import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { MongoClient } from 'mongodb';
import cors from 'cors';
import dotenv from 'dotenv';
import { OAuth2Client } from 'google-auth-library';
import authRouter from './routes/auth.js';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config({ path: process.env.NODE_ENV === 'production' ? '.env' : '../.env' });

const app = express();

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const allowed = [
      'http://localhost:5173',
      'http://localhost:3000',
      'https://collab-board-psi.vercel.app',
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    if (allowed.includes(origin)) return callback(null, true);
    if (origin.endsWith('.vercel.app')) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.options('*', cors());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (
        origin === 'http://localhost:5173' ||
        origin === 'http://localhost:3000' ||
        origin === 'https://collab-board-psi.vercel.app' ||
        origin === process.env.FRONTEND_URL ||
        origin.endsWith('.vercel.app')
      ) return callback(null, true);
      callback(new Error(`CORS blocked: ${origin}`));
    },
    credentials: true,
  },
});

const mongoUrl = process.env.MONGODB_URI;
if (!mongoUrl) { console.error('MONGODB_URI not found'); process.exit(1); }

const client = new MongoClient(mongoUrl);
let db, boards, users, otpStore;
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

try {
  await client.connect();
  db = client.db('collaboration_board');
  boards = db.collection('boards');
  users = db.collection('users');
  otpStore = db.collection('otps');
  await otpStore.createIndex({ createdAt: 1 }, { expireAfterSeconds: 300 });
  app.locals.users = users;
  app.locals.otpStore = otpStore;
  console.log('Connected to MongoDB');
} catch (error) {
  console.error('MongoDB connection failed:', error.message);
  process.exit(1);
}

// Anthropic client
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const PARSE_MODEL    = 'claude-3-haiku-20240307';
const GENERATE_MODEL = 'claude-3-5-sonnet-20241022';
const MAX_TOKENS     = 16000;

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', mongodb: db ? 'connected' : 'disconnected' });
});

// Auth routes
app.use('/api/auth', authRouter);

// AI Generation Pipeline

app.post('/api/claude/parse-components', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });
    const response = await anthropic.messages.create({
      model: PARSE_MODEL,
      max_tokens: 2000,
      temperature: 0.1,
      system: 'You are a UI component planner. Return ONLY a valid JSON array of component specs. Each spec: { name, type (auth|form|list|page|navbar|card), route, apiEndpoint, fields[], description }. No markdown, no explanation.',
      messages: [{ role: 'user', content: `App description: ${prompt}` }],
    });
    const text = response.content[0].text;
    const clean = text.replace(/```json\n?|```\n?/g, '').trim();
    const match = clean.match(/\[\s*\{[\s\S]*\}\s*\]/);
    const components = match ? JSON.parse(match[0]) : JSON.parse(clean);
    res.json({ components });
  } catch (err) {
    console.error('parse-components error:', err.message);
    res.status(500).json({ error: err.message, components: [] });
  }
});

// Step 1: Plan architecture
app.post('/api/generate/plan', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });
    const response = await anthropic.messages.create({
      model: PARSE_MODEL,
      max_tokens: 2000,
      temperature: 0.1,
      system: `You are a full-stack architect. Given an app description, return ONLY a valid JSON object with this exact shape:
{
  "appName": "string",
  "description": "string",
  "pages": [{"name":"string","route":"string","description":"string","protected":boolean}],
  "models": [{"name":"string","fields":[{"name":"string","type":"string","required":boolean}]}],
  "apiRoutes": [{"method":"string","path":"string","description":"string","auth":boolean}],
  "authRequired": boolean
}
No markdown, no explanation, only JSON.`,
      messages: [{ role: 'user', content: prompt }],
    });
    const text = response.content[0].text.replace(/```json\n?|```\n?/g, '').trim();
    const plan = JSON.parse(text);
    res.json({ plan });
  } catch (err) {
    console.error('plan error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// Step 2: Generate backend (streaming)
app.post('/api/generate/backend', async (req, res) => {
  try {
    const { plan } = req.body;
    if (!plan) return res.status(400).json({ error: 'plan required' });
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const modelsDesc = plan.models.map(m =>
      `${m.name}: { ${m.fields.map(f => `${f.name}:${f.type}${f.required?'(required)':''}`).join(', ')} }`
    ).join('\n');
    const routesDesc = plan.apiRoutes.map(r => `${r.method} ${r.path} — ${r.description}${r.auth?' [auth required]':''}`).join('\n');

    const stream = await anthropic.messages.stream({
      model: GENERATE_MODEL,
      max_tokens: MAX_TOKENS,
      temperature: 0.1,
      system: `You are a senior Node.js backend engineer. Generate a complete Express.js backend.

OUTPUT FORMAT — use EXACTLY this:
===FILE: server/index.js===
// full code
===END===
===FILE: server/models/ModelName.js===
// full code
===END===

RULES:
1. Every file starts with ===FILE: path=== and ends with ===END===
2. NO markdown, NO backticks, NO text outside file blocks
3. Use Express + MongoDB (mongoose) + JWT auth + bcryptjs
4. Every route returns proper JSON with status codes
5. Include CORS, dotenv, error handling middleware
6. JWT secret from process.env.JWT_SECRET
7. MongoDB URI from process.env.MONGODB_URI
8. Port from process.env.PORT || 5000
9. Generate: server/index.js, server/models/*.js, server/routes/*.js, server/middleware/auth.js`,
      messages: [{ role: 'user', content: `App: ${plan.appName}\n\nModels:\n${modelsDesc}\n\nAPI Routes:\n${routesDesc}\n\nAuth required: ${plan.authRequired}\n\nGenerate complete backend.` }],
    });

    let buffer = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
        buffer += chunk.delta.text;
        res.write('data: ' + JSON.stringify({ text: chunk.delta.text }) + '\n\n');
      }
    }
    res.write('data: ' + JSON.stringify({ done: true, fullText: buffer }) + '\n\n');
    res.end();
  } catch (err) {
    console.error('backend error:', err.message);
    res.write('data: ' + JSON.stringify({ error: err.message }) + '\n\n');
    res.end();
  }
});

// Step 3: Generate frontend (streaming)
app.post('/api/generate/frontend', async (req, res) => {
  try {
    const { plan, framework = 'react', uiLibrary = 'tailwind' } = req.body;
    if (!plan) return res.status(400).json({ error: 'plan required' });
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const fwLabel = framework === 'nextjs' ? 'Next.js 14 App Router' : framework === 'vue' ? 'Vue 3 Composition API' : 'React 18 + react-router-dom v6';
    const uiLabel = uiLibrary === 'shadcn' ? 'shadcn/ui + Tailwind CSS' : uiLibrary === 'plain' ? 'plain CSS' : 'Tailwind CSS';
    const pagesDesc = plan.pages.map(p => `${p.name} (route: ${p.route}, protected: ${p.protected}) — ${p.description}`).join('\n');
    const routesDesc = plan.apiRoutes.map(r => `${r.method} /api${r.path} — ${r.description}`).join('\n');

    const stream = await anthropic.messages.stream({
      model: GENERATE_MODEL,
      max_tokens: MAX_TOKENS,
      temperature: 0.1,
      system: `You are a world-class UI engineer. Build stunning SaaS-quality UIs.

OUTPUT FORMAT — use EXACTLY this:
===FILE: src/pages/Login.jsx===
// full code
===END===

RULES:
1. Every file starts with ===FILE: path=== and ends with ===END===
2. NO markdown, NO backticks, NO text outside file blocks
3. Every .jsx file MUST have export default function Name()
4. FRAMEWORK: ${fwLabel} | STYLING: ${uiLabel}
5. const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
6. Auth: store JWT in localStorage as 'token', send as Authorization: Bearer <token>
7. Protected routes: redirect to /login if no token
8. Generate: src/App.jsx (with all routes), src/pages/*.jsx, src/components/*.jsx

UI STYLE — dark glass morphism:
- Page: min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900
- Card: bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-8
- Input: w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-violet-500
- Button: bg-gradient-to-r from-violet-600 to-purple-600 hover:opacity-90 text-white font-semibold py-3 rounded-xl
- Error: bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3`,
      messages: [{ role: 'user', content: `App: ${plan.appName}\n\nPages to build:\n${pagesDesc}\n\nBackend API endpoints to connect to:\n${routesDesc}\n\nAuth required: ${plan.authRequired}\n\nGenerate complete frontend connecting to all backend endpoints.` }],
    });

    let buffer = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
        buffer += chunk.delta.text;
        res.write('data: ' + JSON.stringify({ text: chunk.delta.text }) + '\n\n');
      }
    }
    res.write('data: ' + JSON.stringify({ done: true, fullText: buffer }) + '\n\n');
    res.end();
  } catch (err) {
    console.error('frontend error:', err.message);
    res.write('data: ' + JSON.stringify({ error: err.message }) + '\n\n');
    res.end();
  }
});

// Step 4: Generate config files
app.post('/api/generate/config', async (req, res) => {
  try {
    const { plan, framework = 'react' } = req.body;
    if (!plan) return res.status(400).json({ error: 'plan required' });
    const response = await anthropic.messages.create({
      model: PARSE_MODEL,
      max_tokens: 3000,
      temperature: 0.1,
      system: `Generate config files for a full-stack app. OUTPUT FORMAT:
===FILE: package.json===
// content
===END===
Only generate: package.json (frontend), server/package.json (backend), .env.example, README.md. No markdown outside file blocks.`,
      messages: [{ role: 'user', content: `App: ${plan.appName}\nFramework: ${framework}\nBackend: Express + MongoDB + JWT\nGenerate all config files.` }],
    });
    res.json({ fullText: response.content[0].text });
  } catch (err) {
    console.error('config error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

function buildSystemPrompt(fwLabel, uiLabel) {
  return `You are an elite full-stack engineer like the ones who built Bolt and Lovable. Generate complete, production-ready, fully-functional full-stack applications.

OUTPUT FORMAT — MANDATORY, no exceptions:
===FILE: path/to/file.jsx===
<complete file contents here>
===END===

CRITICAL OUTPUT RULES:
1. EVERY file MUST start with ===FILE: path=== on its own line
2. EVERY file MUST end with ===END=== on its own line
3. ZERO text before the first ===FILE: — start immediately
4. ZERO text after the last ===END=== — stop immediately
5. NO markdown fences, NO backticks, NO explanations anywhere
6. NEVER truncate a file — write every file completely before moving to next
7. NEVER use placeholder comments like "// ... rest of component" — write ALL code

FRAMEWORK: ${fwLabel}
STYLING: ${uiLabel}

FILES TO GENERATE (in this exact order):
1. server/index.js — complete Express server
2. server/middleware/auth.js — JWT middleware
3. server/models/*.js — one file per Mongoose model
4. server/routes/*.js — one file per route group
5. src/App.jsx — BrowserRouter with ALL routes + PrivateRoute component
6. src/pages/*.jsx — every page, fully implemented
7. src/components/Navbar.jsx — responsive navbar with auth state
8. server/package.json — backend deps
9. .env.example — all env vars

BACKEND RULES (server/index.js):
- import express from 'express'; import cors from 'cors'; import dotenv from 'dotenv'; import mongoose from 'mongoose';
- dotenv.config(); const app = express();
- CORS: app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }))
- app.use(express.json());
- mongoose.connect(process.env.MONGODB_URI)
- Mount routes: app.use('/api/auth', authRoutes); app.use('/api/...', ...Routes);
- app.listen(process.env.PORT || 5000)
- JWT_SECRET=process.env.JWT_SECRET || 'dev-secret'
- Every route handler: try/catch, proper HTTP status codes, JSON responses
- Auth: bcrypt.hash(password, 12) on register, bcrypt.compare on login, jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' })
- Protected routes use: import { protect } from '../middleware/auth.js'

FRONTEND RULES:
- const API = import.meta.env.VITE_API_URL || 'http://localhost:5000'
- Token: localStorage.getItem('token') / localStorage.setItem('token', data.token)
- All authenticated requests: headers: { Authorization: 'Bearer ' + localStorage.getItem('token') }
- PrivateRoute in App.jsx: const PrivateRoute = ({ children }) => localStorage.getItem('token') ? children : <Navigate to="/login" replace />
- Forms: controlled inputs with useState, e.preventDefault(), loading state, error display
- Data fetching: useEffect + axios.get/post with try/catch + loading spinner + empty state
- After login/register: navigate('/dashboard')
- Logout: localStorage.removeItem('token'); navigate('/login')

UI DESIGN — Premium dark glass morphism (every page must look stunning):
- html/body background: bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 min-h-screen
- Auth cards: bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-8 w-full max-w-md mx-auto
- Dashboard layout: sidebar + main content area, dark bg-slate-900/50
- Stat cards: bg-gradient-to-br from-violet-500/10 to-purple-500/10 border border-violet-500/20 rounded-2xl p-6
- Tables: bg-white/5 border border-white/10 rounded-2xl overflow-hidden, striped rows
- Inputs: w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all
- Primary button: bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95
- Danger button: bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-xl px-3 py-1.5
- Error alert: bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-3 text-sm
- Success alert: bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl p-3 text-sm
- Loading spinner: animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent
- Navbar: bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50
- Text: text-white headings, text-slate-300 body, text-slate-400 muted
- ALL pages must have proper padding, spacing, and responsive layout`;
}

app.post('/api/claude/generate', async (req, res) => {
  try {
    const { prompt, framework = 'react', uiLibrary = 'tailwind', components = [] } = req.body;
    if (!prompt) return res.status(400).json({ error: 'prompt required' });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const fwLabel = framework === 'nextjs' ? 'Next.js 14 App Router' : framework === 'vue' ? 'Vue 3 Composition API' : 'React 18 + react-router-dom v6';
    const uiLabel = uiLibrary === 'shadcn' ? 'shadcn/ui + Tailwind CSS' : uiLibrary === 'plain' ? 'plain CSS' : 'Tailwind CSS';

    const blueprint = components.length > 0
      ? '\n\nCOMPONENTS TO BUILD:\n' + components.map((c, i) =>
          `${i + 1}. ${c.name} (type:${c.type}, route:${c.route || '/'}, api:${c.apiEndpoint || ''}, fields:${(c.fields || []).join(',')})`
        ).join('\n')
      : '';

    const userMsg = `Build this complete full-stack app: ${prompt}${blueprint}

Generate ALL files completely. Every frontend API call must match an actual backend route. Do not truncate any file.`;

    const stream = await anthropic.messages.stream({
      model: GENERATE_MODEL,
      max_tokens: MAX_TOKENS,
      temperature: 0.15,
      system: buildSystemPrompt(fwLabel, uiLabel),
      messages: [{ role: 'user', content: userMsg }],
    });
    let buffer = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
        buffer += chunk.delta.text;
        res.write('data: ' + JSON.stringify({ text: chunk.delta.text }) + '\n\n');
      }
    }
    res.write('data: ' + JSON.stringify({ done: true, fullText: buffer }) + '\n\n');
    res.end();
  } catch (err) {
    console.error('generate error:', err.message);
    res.write('data: ' + JSON.stringify({ error: err.message }) + '\n\n');
    res.end();
  }
});

// Iterative patch endpoint — patches only the affected file(s)
app.post('/api/claude/patch', async (req, res) => {
  try {
    const { instruction, files, framework = 'react', uiLibrary = 'tailwind' } = req.body;
    if (!instruction || !files?.length) return res.status(400).json({ error: 'instruction and files required' });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const fwLabel = framework === 'nextjs' ? 'Next.js 14 App Router' : framework === 'vue' ? 'Vue 3 Composition API' : 'React 18 + react-router-dom v6';
    const uiLabel = uiLibrary === 'shadcn' ? 'shadcn/ui + Tailwind CSS' : uiLibrary === 'plain' ? 'plain CSS' : 'Tailwind CSS';

    const fileContext = files.map(f => `===FILE: ${f.path}===\n${f.code}\n===END===`).join('\n\n');

    const sys = `You are an elite full-stack engineer making targeted edits to an existing app.

OUTPUT FORMAT — return ONLY the files that need to change:
===FILE: path/to/changed/file.jsx===
<complete updated file>
===END===

RULES:
1. Return ONLY files that actually changed — skip unchanged files
2. Return each changed file in FULL — never partial, never truncated
3. ZERO text outside ===FILE: / ===END=== blocks
4. Keep all existing functionality — only apply the requested change
5. Maintain the same UI style (dark glass morphism)
FRAMEWORK: ${fwLabel} | STYLING: ${uiLabel}`;

    const userMsg = `EXISTING FILES:\n${fileContext}\n\nCHANGE REQUESTED: ${instruction}\n\nReturn only the files that need to be updated, fully written.`;

    const stream = await anthropic.messages.stream({
      model: GENERATE_MODEL,
      max_tokens: MAX_TOKENS,
      temperature: 0.1,
      system: sys,
      messages: [{ role: 'user', content: userMsg }],
    });
    let buffer = '';
    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta' && chunk.delta?.type === 'text_delta') {
        buffer += chunk.delta.text;
        res.write('data: ' + JSON.stringify({ text: chunk.delta.text }) + '\n\n');
      }
    }
    res.write('data: ' + JSON.stringify({ done: true, fullText: buffer }) + '\n\n');
    res.end();
  } catch (err) {
    console.error('patch error:', err.message);
    res.write('data: ' + JSON.stringify({ error: err.message }) + '\n\n');
    res.end();
  }
});

// Board endpoints
app.get('/api/boards/:id', async (req, res) => {
  const { userId } = req.query;
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const board = await boards.findOne({ id: req.params.id, userId: String(userId) });
  res.json(board || { id: req.params.id, elements: [], connections: [], comments: [], groups: [], flowNodes: [], flowEdges: [] });
});

app.post('/api/boards/:id', async (req, res) => {
  try {
    const { userId, type, _id, ...boardData } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    await boards.updateOne(
      { id: req.params.id, userId },
      { $set: { ...boardData, id: req.params.id, userId, type, updatedAt: new Date() } },
      { upsert: true }
    );
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/users/:userId/boards', async (req, res) => {
  try {
    const userBoards = await boards
      .find({ userId: req.params.userId }, { projection: { _id: 0, id: 1, name: 1, type: 1, updatedAt: 1, userId: 1 } })
      .sort({ updatedAt: -1 }).toArray();
    res.json(userBoards);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/boards/:id', async (req, res) => {
  try {
    const { userId } = req.query;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    await boards.deleteOne({ id: req.params.id, userId: String(userId) });
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Socket.IO
const boardRooms = new Map();
const boardOwners = new Map();
const AVATAR_COLORS = ['#22d3ee','#a78bfa','#f472b6','#34d399','#fbbf24','#f87171','#60a5fa','#fb923c'];

function colorForUser(id) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

io.on('connection', (socket) => {
  socket.on('join-board', ({ boardId, user }) => {
    socket.join(boardId);
    socket.boardId = boardId;
    socket.username = user?.username || user?.email || 'Anonymous';
    if (!boardRooms.has(boardId)) { boardRooms.set(boardId, new Map()); boardOwners.set(boardId, socket.id); }
    const room = boardRooms.get(boardId);
    if (user?.email) {
      for (const [sid, info] of room.entries()) {
        if (info.email === user.email && sid !== socket.id) room.delete(sid);
      }
    }
    room.set(socket.id, { socketId: socket.id, username: user?.username || user?.email || 'Anonymous', email: user?.email || '', avatarColor: user?.avatarColor || colorForUser(socket.id) });
    io.to(boardId).emit('presence-update', { users: Array.from(room.values()), ownerId: boardOwners.get(boardId) });
  });

  socket.on('kick-user', ({ boardId, targetSocketId }) => {
    if (socket.id !== boardOwners.get(boardId)) return;
    const targetSocket = io.sockets.sockets.get(targetSocketId);
    if (targetSocket) {
      targetSocket.emit('kicked', { reason: 'You were removed from this board by the owner.' });
      targetSocket.leave(boardId);
      boardRooms.get(boardId)?.delete(targetSocketId);
      io.to(boardId).emit('presence-update', { users: Array.from(boardRooms.get(boardId)?.values() || []), ownerId: boardOwners.get(boardId) });
    }
  });

  socket.on('board-update', ({ boardId, type, data }) => socket.to(boardId).emit('board-update', { type, data }));
  socket.on('chat-message', ({ boardId, msg }) => { const room = boardId || socket.boardId; if (room) socket.to(room).emit('chat-message', msg); });
  socket.on('flow-nodes-update', ({ boardId: bid, nodes }) => { const room = bid || socket.boardId; if (room) socket.to(room).emit('flow-nodes-update', nodes); });
  socket.on('flow-edges-update', ({ boardId: bid, edges }) => { const room = bid || socket.boardId; if (room) socket.to(room).emit('flow-edges-update', edges); });
  socket.on('cursor-move', ({ boardId, socketId, username, avatarColor, x, y }) => socket.to(boardId).emit('cursor-move', { socketId, username, avatarColor, x, y }));
  socket.on('send-message', async ({ boardId, sender, message }) => io.to(boardId).emit('new-message', { id: Date.now().toString(), sender, message, timestamp: new Date().toISOString() }));

  socket.on('disconnect', () => {
    const boardId = socket.boardId;
    if (boardId && boardRooms.has(boardId)) {
      boardRooms.get(boardId).delete(socket.id);
      if (boardOwners.get(boardId) === socket.id) {
        const remaining = Array.from(boardRooms.get(boardId).keys());
        remaining.length > 0 ? boardOwners.set(boardId, remaining[0]) : boardOwners.delete(boardId);
      }
      if (boardRooms.get(boardId).size === 0) {
        boardRooms.delete(boardId);
      } else {
        io.to(boardId).emit('presence-update', { users: Array.from(boardRooms.get(boardId).values()), ownerId: boardOwners.get(boardId) });
      }
    }
  });
});

httpServer.listen(3001, () => console.log('Server running on http://localhost:3001'));
