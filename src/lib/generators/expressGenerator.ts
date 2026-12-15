import type { BackendModel } from './types';
import type { Database } from '@/store/useAppStore';
import { generateModelSchema, getDbImports, getDbConnection, capitalize } from './shared';

export function generateExpressCode(model: BackendModel, database: Database): string {
  const { routes, models } = model;
  const imports = getDbImports(database);
  const connection = getDbConnection(database);
  const schemas = models.map((m) => generateModelSchema(m, database)).join('\n\n');

  // Always generate full CRUD for every model — prevents 404s on frontend
  const modelCruds = models.map((m) => {
    const rawName = m.name.replace(/\$\{[^}]*\}/g, '').replace(/[^a-zA-Z0-9]/g, '');
    const modelName = capitalize(rawName || 'Resource');
    const plural = modelName.toLowerCase() + 's';
    return `// --- ${modelName} CRUD ---
app.get('/api/${plural}', async (req, res) => {
  try {
    const data = await ${modelName}.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/${plural}/:id', async (req, res) => {
  try {
    const doc = await ${modelName}.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, data: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/${plural}', async (req, res) => {
  try {
    const doc = new ${modelName}(req.body);
    const saved = await doc.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/${plural}/:id', async (req, res) => {
  try {
    const doc = await ${modelName}.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, data: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/${plural}/:id', async (req, res) => {
  try {
    const doc = await ${modelName}.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});`;
  }).join('\n\n');

  // Extra routes from parser (non-duplicate)
  const modelPaths = new Set(models.map(m => {
    const raw = m.name.replace(/\$\{[^}]*\}/g, '').replace(/[^a-zA-Z0-9]/g, '');
    return `/api/${raw.toLowerCase()}s`;
  }));

  const extraRoutes = routes
    .filter(r => !modelPaths.has(r.path.replace(/\/:id$/, '')))
    .map((r) => {
      const matchingModel = models.find((m) => r.path.toLowerCase().includes(m.name.toLowerCase())) || models[0];
      const modelName = matchingModel ? capitalize(matchingModel.name.replace(/[^a-zA-Z0-9]/g, '')) : 'Resource';
      const fixedPath = r.path.replace(/\$\{[^}]+\}/g, ':id');
      if (r.method === 'DELETE') {
        return `app.delete('${fixedPath}', async (req, res) => {
  try {
    const doc = await ${modelName}.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});`;
      }
      if (r.method === 'PUT') {
        return `app.put('${fixedPath}', async (req, res) => {
  try {
    const doc = await ${modelName}.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: 'Not found' });
    res.json({ success: true, data: doc });
  } catch (err) { res.status(500).json({ error: err.message }); }
});`;
      }
      if (r.method === 'POST') {
        return `app.post('${fixedPath}', async (req, res) => {
  try {
    const doc = new ${modelName}(req.body);
    const saved = await doc.save();
    res.status(201).json({ success: true, data: saved });
  } catch (err) { res.status(500).json({ error: err.message }); }
});`;
      }
      return `app.get('${fixedPath}', async (req, res) => {
  try {
    const data = await ${modelName}.find({}).sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (err) { res.status(500).json({ error: err.message }); }
});`;
    }).join('\n\n');

  return `// ============================================
// FullStack Auto Architect — Express.js Server
// Database: ${database.toUpperCase()}
// ============================================

import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
${imports}
import 'dotenv/config';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
}));
app.use(express.json());

// Database Connection
${connection}

// ============================================
// Models
// ============================================

${schemas || '// No models detected'}

// User model for auth
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
}, { timestamps: true });
const User = mongoose.model('User', UserSchema);

// ============================================
// Auth Routes
// ============================================

app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name || email.split('@')[0], email, password: hashed });
    res.status(201).json({ token: user._id.toString(), user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
    res.json({ token: user._id.toString(), user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ============================================
// API Routes
// ============================================

${modelCruds}

${extraRoutes ? extraRoutes + '\n' : ''}// 404 + Error handlers
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));
app.use((err, req, res, next) => res.status(500).json({ error: err.message }));

app.listen(PORT, () => console.log(\`🚀 Server running on http://localhost:\${PORT}\`));
`;
}
