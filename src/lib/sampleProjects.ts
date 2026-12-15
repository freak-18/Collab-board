import type { GeneratedFile } from './claudeGenerator';

export interface SampleProject {
  id: string;
  label: string;
  description: string;
  prompt: string;
  files: GeneratedFile[];
}

// ─── SAMPLE 1: Login + Dashboard + User List ────────────────────────────────
const sample1Files: GeneratedFile[] = [
  {
    path: 'src/App.jsx',
    code: `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import UserList from './pages/UserList';
import Navbar from './components/Navbar';

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><><Navbar /><Dashboard /></></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><><Navbar /><Dashboard /></></PrivateRoute>} />
        <Route path="/users" element={<PrivateRoute><><Navbar /><UserList /></></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}`,
  },
  {
    path: 'src/pages/Login.jsx',
    code: `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Login() {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const body = tab === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(\`\${API}/api/auth/\${tab}\`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-purple-600 shadow-lg shadow-violet-500/30 mb-4">
            <span className="text-2xl">⚡</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Welcome back</h1>
          <p className="text-slate-400 mt-1 text-sm">Sign in to your account to continue</p>
        </div>
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-8">
          <div className="flex rounded-xl bg-white/5 p-1 mb-6">
            {['login','register'].map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); }}
                className={\`flex-1 py-2 rounded-lg text-sm font-semibold transition-all \${tab===t ? 'bg-violet-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}\`}>
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>
          {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
          <form onSubmit={handle} className="space-y-4">
            {tab === 'register' && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                <input value={name} onChange={e => setName(e.target.value)} required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                  placeholder="John Doe" />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} required
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-violet-500/25 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed mt-2">
              {loading ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/>Processing...</span> : tab === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/pages/Dashboard.jsx',
    code: `import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const STATS = [
  { key: 'users',    label: 'Total Users',    icon: '👥', gradient: 'from-violet-500 to-purple-600',  shadow: 'shadow-violet-500/20' },
  { key: 'orders',   label: 'Total Orders',   icon: '📦', gradient: 'from-blue-500 to-cyan-600',      shadow: 'shadow-blue-500/20'   },
  { key: 'revenue',  label: 'Revenue',        icon: '💰', gradient: 'from-emerald-500 to-teal-600',   shadow: 'shadow-emerald-500/20', prefix: '$' },
  { key: 'growth',   label: 'Growth',         icon: '📈', gradient: 'from-orange-500 to-pink-600',    shadow: 'shadow-orange-500/20', suffix: '%' },
];

export default function Dashboard() {
  const [stats, setStats] = useState({ users: 1284, orders: 573, revenue: 48320, growth: 12 });
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const activity = [
    { id:1, user:'Alice Johnson',  action:'Placed a new order',      time:'2 min ago',  avatar:'AJ', color:'bg-violet-500' },
    { id:2, user:'Bob Smith',      action:'Updated profile settings', time:'15 min ago', avatar:'BS', color:'bg-blue-500'   },
    { id:3, user:'Carol White',    action:'Submitted a support ticket',time:'1 hr ago',  avatar:'CW', color:'bg-emerald-500'},
    { id:4, user:'David Lee',      action:'Completed onboarding',     time:'3 hr ago',   avatar:'DL', color:'bg-orange-500' },
    { id:5, user:'Eva Martinez',   action:'Upgraded to Pro plan',     time:'5 hr ago',   avatar:'EM', color:'bg-pink-500'   },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">Good morning, {user.name || 'Admin'} 👋</h1>
          <p className="text-slate-400 mt-1 text-sm">Here's what's happening with your app today.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {STATS.map(s => (
            <div key={s.key} className={\`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-all hover:scale-105 shadow-lg \${s.shadow}\`}>
              <div className={\`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br \${s.gradient} shadow-lg mb-4\`}>
                <span className="text-xl">{s.icon}</span>
              </div>
              <p className="text-3xl font-bold text-white">
                {loading ? '...' : \`\${s.prefix||''}\${stats[s.key]?.toLocaleString()}\${s.suffix||''}\`}
              </p>
              <p className="text-slate-400 text-sm mt-1">{s.label}</p>
              <p className="text-emerald-400 text-xs mt-2 font-medium">↑ 8.2% from last month</p>
            </div>
          ))}
        </div>
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <button className="text-xs text-violet-400 hover:text-violet-300 font-medium transition-colors">View all →</button>
          </div>
          <div className="space-y-4">
            {activity.map(a => (
              <div key={a.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
                <div className={\`w-10 h-10 rounded-full \${a.color} flex items-center justify-center text-white text-xs font-bold shrink-0\`}>{a.avatar}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{a.user}</p>
                  <p className="text-xs text-slate-400 truncate">{a.action}</p>
                </div>
                <span className="text-xs text-slate-500 shrink-0">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/pages/UserList.jsx',
    code: `import { useState, useEffect } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MOCK = [
  { _id:'1', name:'Alice Johnson',  email:'alice@example.com',  role:'Admin',  status:'Active',   joined:'Jan 12, 2024' },
  { _id:'2', name:'Bob Smith',      email:'bob@example.com',    role:'User',   status:'Active',   joined:'Feb 3, 2024'  },
  { _id:'3', name:'Carol White',    email:'carol@example.com',  role:'Editor', status:'Inactive', joined:'Mar 7, 2024'  },
  { _id:'4', name:'David Lee',      email:'david@example.com',  role:'User',   status:'Active',   joined:'Apr 1, 2024'  },
  { _id:'5', name:'Eva Martinez',   email:'eva@example.com',    role:'User',   status:'Active',   joined:'May 20, 2024' },
];

export default function UserList() {
  const [users, setUsers] = useState(MOCK);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id) => setUsers(prev => prev.filter(u => u._id !== id));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">User Management</h1>
            <p className="text-slate-400 text-sm mt-1">{users.length} total users</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-violet-500/25">
            + Add User
          </button>
        </div>
        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-white/10">
            <input value={search} onChange={e => setSearch(e.target.value)}
              className="w-full max-w-sm bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
              placeholder="Search users..." />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['User','Email','Role','Status','Joined','Actions'].map(h => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map(u => (
                  <tr key={u._id} className="hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {u.name.split(' ').map(n=>n[0]).join('')}
                        </div>
                        <span className="font-medium text-white">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-slate-400">{u.email}</td>
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-violet-500/20 text-violet-300 border border-violet-500/30">{u.role}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={\`px-2.5 py-1 rounded-full text-xs font-medium \${u.status==='Active' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'}\`}>{u.status}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-400">{u.joined}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors">Edit</button>
                        <button onClick={() => handleDelete(u._id)} className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-medium border border-red-500/30 transition-colors">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-500">No users found</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/components/Navbar.jsx',
    code: `import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const LINKS = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/users',     label: 'Users',     icon: '👥' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const logout = () => { localStorage.clear(); navigate('/login'); };

  return (
    <nav className="bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold">⚡</div>
            <span className="text-white font-bold text-sm">MyApp</span>
          </div>
          <div className="hidden md:flex items-center gap-1">
            {LINKS.map(l => (
              <button key={l.href} onClick={() => navigate(l.href)}
                className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all \${location.pathname === l.href ? 'bg-violet-600/30 text-violet-300 border border-violet-500/30' : 'text-slate-400 hover:text-white hover:bg-white/10'}\`}>
                <span className="text-xs">{l.icon}</span>{l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold">
              {(user.name||'U')[0]}
            </div>
            <span className="text-slate-300 text-xs font-medium">{user.name || user.email || 'User'}</span>
          </div>
          <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-medium border border-red-500/30 transition-colors">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}`,
  },
  {
    path: 'server/index.js',
    code: `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/myapp');

const UserSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: { type: String, default: 'User' },
  status: { type: String, default: 'Active' },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: 'Email already exists' });
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashed });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password))
      return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/users', auth, async (req, res) => {
  try {
    const users = await User.find({}, '-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/users/:id', auth, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/stats', auth, async (req, res) => {
  try {
    const users = await User.countDocuments();
    res.json({ users, orders: 573, revenue: 48320, growth: 12 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.listen(process.env.PORT || 5000, () => console.log('Server running on port 5000'));`,
  },
  {
    path: 'server/package.json',
    code: JSON.stringify({
      name: 'backend-api', version: '1.0.0', type: 'module',
      scripts: { start: 'node index.js', dev: 'nodemon index.js' },
      dependencies: { express: '^4.18.2', cors: '^2.8.5', dotenv: '^16.3.1', mongoose: '^8.0.0', bcryptjs: '^2.4.3', jsonwebtoken: '^9.0.2' },
      devDependencies: { nodemon: '^3.0.1' },
    }, null, 2),
  },
  {
    path: '.env.example',
    code: `MONGODB_URI=mongodb://localhost:27017/myapp\nJWT_SECRET=your-super-secret-key\nFRONTEND_URL=http://localhost:3000\nPORT=5000`,
  },
];

// ─── SAMPLE 2: Navbar + Product List + Add Product Form ─────────────────────
const sample2Files: GeneratedFile[] = [
  {
    path: 'src/App.jsx',
    code: `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Products from './pages/Products';
import AddProduct from './pages/AddProduct';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900">
        <Navbar />
        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/add" element={<AddProduct />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}`,
  },
  {
    path: 'src/components/Navbar.jsx',
    code: `import { useNavigate, useLocation } from 'react-router-dom';

const LINKS = [
  { href: '/products',     label: 'Products', icon: '🛍️' },
  { href: '/products/add', label: 'Add Product', icon: '➕' },
];

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  return (
    <nav className="bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center text-white text-xs font-bold">🛍️</div>
            <span className="text-white font-bold text-sm">ShopAdmin</span>
          </div>
          <div className="flex items-center gap-1">
            {LINKS.map(l => (
              <button key={l.href} onClick={() => navigate(l.href)}
                className={\`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all \${location.pathname === l.href ? 'bg-blue-600/30 text-blue-300 border border-blue-500/30' : 'text-slate-400 hover:text-white hover:bg-white/10'}\`}>
                <span className="text-xs">{l.icon}</span>{l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
          <span className="text-slate-300 text-xs font-medium">Admin Panel</span>
        </div>
      </div>
    </nav>
  );
}`,
  },
  {
    path: 'src/pages/Products.jsx',
    code: `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const MOCK_PRODUCTS = [
  { _id:'1', name:'Wireless Headphones', price:129.99, category:'Electronics', description:'Premium noise-cancelling headphones', stock:45, status:'In Stock' },
  { _id:'2', name:'Mechanical Keyboard', price:89.99,  category:'Electronics', description:'RGB backlit mechanical keyboard',    stock:23, status:'In Stock' },
  { _id:'3', name:'Ergonomic Chair',     price:349.99, category:'Furniture',   description:'Lumbar support office chair',       stock:8,  status:'Low Stock' },
  { _id:'4', name:'Standing Desk',       price:599.99, category:'Furniture',   description:'Height-adjustable standing desk',   stock:0,  status:'Out of Stock' },
  { _id:'5', name:'USB-C Hub',           price:49.99,  category:'Electronics', description:'7-in-1 USB-C multiport adapter',    stock:120,status:'In Stock' },
  { _id:'6', name:'Monitor 4K',          price:799.99, category:'Electronics', description:'27-inch 4K IPS display',            stock:15, status:'In Stock' },
];

const STATUS_STYLE = {
  'In Stock':    'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Low Stock':   'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'Out of Stock':'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function Products() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const navigate = useNavigate();

  const categories = ['All', ...new Set(MOCK_PRODUCTS.map(p => p.category))];
  const filtered = products.filter(p =>
    (category === 'All' || p.category === category) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id) => setProducts(prev => prev.filter(p => p._id !== id));

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Products</h1>
          <p className="text-slate-400 text-sm mt-1">{filtered.length} of {products.length} products</p>
        </div>
        <button onClick={() => navigate('/products/add')}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25">
          + Add Product
        </button>
      </div>
      <div className="flex flex-wrap gap-3 mb-6">
        <input value={search} onChange={e => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] bg-white/10 border border-white/20 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          placeholder="Search products..." />
        <div className="flex gap-2">
          {categories.map(c => (
            <button key={c} onClick={() => setCategory(c)}
              className={\`px-3 py-2 rounded-xl text-xs font-semibold border transition-all \${category===c ? 'bg-blue-600/30 text-blue-300 border-blue-500/30' : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/20'}\`}>
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(p => (
          <div key={p._id} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 hover:bg-white/8 hover:border-white/20 transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20 flex items-center justify-center text-2xl">
                {p.category === 'Electronics' ? '💻' : '🪑'}
              </div>
              <span className={\`px-2.5 py-1 rounded-full text-xs font-medium border \${STATUS_STYLE[p.status]}\`}>{p.status}</span>
            </div>
            <h3 className="font-semibold text-white mb-1">{p.name}</h3>
            <p className="text-slate-400 text-xs mb-3 line-clamp-2">{p.description}</p>
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl font-bold text-white">\${p.price}</span>
              <span className="text-xs text-slate-500">{p.stock} in stock</span>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition-colors">Edit</button>
              <button onClick={() => handleDelete(p._id)} className="px-3 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-medium border border-red-500/30 transition-colors">Delete</button>
            </div>
          </div>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500">No products found</div>
      )}
    </div>
  );
}`,
  },
  {
    path: 'src/pages/AddProduct.jsx',
    code: `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const CATEGORIES = ['Electronics', 'Furniture', 'Clothing', 'Books', 'Sports', 'Other'];

export default function AddProduct() {
  const [form, setForm] = useState({ name:'', price:'', description:'', category:'Electronics', stock:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const res = await fetch(\`\${API}/api/products\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + localStorage.getItem('token') },
        body: JSON.stringify({ ...form, price: parseFloat(form.price), stock: parseInt(form.stock) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add product');
      setSuccess(true);
      setTimeout(() => navigate('/products'), 1500);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  if (success) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-3xl mx-auto mb-4">✓</div>
        <p className="text-white font-semibold text-lg">Product added successfully!</p>
        <p className="text-slate-400 text-sm mt-1">Redirecting to products...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center gap-3 mb-8">
        <button onClick={() => navigate('/products')} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors">←</button>
        <div>
          <h1 className="text-2xl font-bold text-white">Add Product</h1>
          <p className="text-slate-400 text-sm">Fill in the details below</p>
        </div>
      </div>
      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
        {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { key:'name',        label:'Product Name',  type:'text',   placeholder:'e.g. Wireless Headphones' },
            { key:'price',       label:'Price ($)',      type:'number', placeholder:'e.g. 99.99' },
            { key:'stock',       label:'Stock Quantity', type:'number', placeholder:'e.g. 50' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">{f.label}</label>
              <input type={f.type} value={form[f.key]} onChange={set(f.key)} required
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder={f.placeholder} />
            </div>
          ))}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Category</label>
            <select value={form.category} onChange={set('category')}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all">
              {CATEGORIES.map(c => <option key={c} value={c} className="bg-slate-800">{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={set('description')} rows={3}
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
              placeholder="Describe the product..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate('/products')}
              className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50">
              {loading ? 'Adding...' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'server/index.js',
    code: `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/shopdb');

const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: String,
  category: { type: String, default: 'Other' },
  stock: { type: Number, default: 0 },
}, { timestamps: true });

const Product = mongoose.model('Product', ProductSchema);

app.get('/api/products', async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = {};
    if (search) query.name = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;
    const products = await Product.find(query).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(product);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.listen(process.env.PORT || 5000, () => console.log('Server on port 5000'));`,
  },
  {
    path: 'server/package.json',
    code: JSON.stringify({
      name: 'backend-api', version: '1.0.0', type: 'module',
      scripts: { start: 'node index.js', dev: 'nodemon index.js' },
      dependencies: { express: '^4.18.2', cors: '^2.8.5', dotenv: '^16.3.1', mongoose: '^8.0.0', bcryptjs: '^2.4.3', jsonwebtoken: '^9.0.2' },
      devDependencies: { nodemon: '^3.0.1' },
    }, null, 2),
  },
  {
    path: '.env.example',
    code: `MONGODB_URI=mongodb://localhost:27017/shopdb\nJWT_SECRET=your-super-secret-key\nFRONTEND_URL=http://localhost:3000\nPORT=5000`,
  },
];

// ─── SAMPLE 3: Registration + Dashboard with Orders & Revenue ───────────────
const sample3Files: GeneratedFile[] = [
  {
    path: 'src/App.jsx',
    code: `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Navbar from './components/Navbar';

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/register" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<PrivateRoute><><Navbar /><Dashboard /></></PrivateRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}`,
  },
  {
    path: 'src/pages/Register.jsx',
    code: `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function Register() {
  const [tab, setTab] = useState('register');
  const [form, setForm] = useState({ name:'', email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handle = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const body = tab === 'login' ? { email: form.email, password: form.password } : form;
      const res = await fetch(\`\${API}/api/auth/\${tab}\`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/dashboard');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  const FIELDS = tab === 'register'
    ? [{ k:'name', label:'Full Name', type:'text', ph:'John Doe' }, { k:'email', label:'Email', type:'email', ph:'you@example.com' }, { k:'password', label:'Password', type:'password', ph:'••••••••' }]
    : [{ k:'email', label:'Email', type:'email', ph:'you@example.com' }, { k:'password', label:'Password', type:'password', ph:'••••••••' }];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-500/30 mb-4">
            <span className="text-2xl">📊</span>
          </div>
          <h1 className="text-3xl font-bold text-white">Analytics Pro</h1>
          <p className="text-slate-400 mt-1 text-sm">Track your orders and revenue in real-time</p>
        </div>
        <div className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl p-8">
          <div className="flex rounded-xl bg-white/5 p-1 mb-6">
            {['register','login'].map(t => (
              <button key={t} onClick={() => { setTab(t); setError(''); }}
                className={\`flex-1 py-2 rounded-lg text-sm font-semibold transition-all \${tab===t ? 'bg-emerald-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}\`}>
                {t === 'register' ? 'Create Account' : 'Sign In'}
              </button>
            ))}
          </div>
          {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}
          <form onSubmit={handle} className="space-y-4">
            {FIELDS.map(f => (
              <div key={f.k}>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">{f.label}</label>
                <input type={f.type} value={form[f.k]} onChange={set(f.k)} required
                  className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                  placeholder={f.ph} />
              </div>
            ))}
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/25 active:scale-95 disabled:opacity-50 mt-2">
              {loading ? 'Processing...' : tab === 'register' ? 'Create Account' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/pages/Dashboard.jsx',
    code: `import { useState } from 'react';

const STATS = [
  { label:'Total Orders',   value:'2,847',  change:'+12.5%', icon:'📦', gradient:'from-blue-500 to-cyan-600',     shadow:'shadow-blue-500/20',    up:true  },
  { label:'Total Revenue',  value:'$94,320',change:'+8.2%',  icon:'💰', gradient:'from-emerald-500 to-teal-600',  shadow:'shadow-emerald-500/20', up:true  },
  { label:'Avg Order Value',value:'$33.13', change:'-2.1%',  icon:'🛒', gradient:'from-orange-500 to-amber-600',  shadow:'shadow-orange-500/20',  up:false },
  { label:'Active Customers',value:'1,429', change:'+18.7%', icon:'👥', gradient:'from-violet-500 to-purple-600', shadow:'shadow-violet-500/20',  up:true  },
];

const ORDERS = [
  { id:'#ORD-001', customer:'Alice Johnson',  product:'Wireless Headphones', amount:'$129.99', status:'Delivered', date:'Jan 15' },
  { id:'#ORD-002', customer:'Bob Smith',      product:'Mechanical Keyboard',  amount:'$89.99',  status:'Shipped',   date:'Jan 16' },
  { id:'#ORD-003', customer:'Carol White',    product:'Ergonomic Chair',      amount:'$349.99', status:'Processing',date:'Jan 17' },
  { id:'#ORD-004', customer:'David Lee',      product:'USB-C Hub',            amount:'$49.99',  status:'Delivered', date:'Jan 17' },
  { id:'#ORD-005', customer:'Eva Martinez',   product:'Monitor 4K',           amount:'$799.99', status:'Shipped',   date:'Jan 18' },
];

const STATUS_STYLE = {
  Delivered:  'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  Shipped:    'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Processing: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Cancelled:  'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const [period, setPeriod] = useState('This Month');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Welcome back, {user.name || 'Admin'}</p>
          </div>
          <div className="flex gap-2">
            {['Today','This Week','This Month'].map(p => (
              <button key={p} onClick={() => setPeriod(p)}
                className={\`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all \${period===p ? 'bg-emerald-600/30 text-emerald-300 border-emerald-500/30' : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/20'}\`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {STATS.map(s => (
            <div key={s.label} className={\`bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-white/8 transition-all hover:scale-105 shadow-lg \${s.shadow}\`}>
              <div className={\`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br \${s.gradient} shadow-lg mb-4\`}>
                <span className="text-xl">{s.icon}</span>
              </div>
              <p className="text-2xl font-bold text-white">{s.value}</p>
              <p className="text-slate-400 text-sm mt-1">{s.label}</p>
              <p className={\`text-xs mt-2 font-medium \${s.up ? 'text-emerald-400' : 'text-red-400'}\`}>
                {s.up ? '↑' : '↓'} {s.change} vs last period
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between p-6 border-b border-white/10">
            <h2 className="text-lg font-semibold text-white">Recent Orders</h2>
            <button className="text-xs text-emerald-400 hover:text-emerald-300 font-medium transition-colors">View all →</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['Order ID','Customer','Product','Amount','Status','Date'].map(h => (
                    <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ORDERS.map(o => (
                  <tr key={o.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-5 py-4 font-mono text-xs text-slate-300">{o.id}</td>
                    <td className="px-5 py-4 font-medium text-white">{o.customer}</td>
                    <td className="px-5 py-4 text-slate-400">{o.product}</td>
                    <td className="px-5 py-4 font-semibold text-white">{o.amount}</td>
                    <td className="px-5 py-4">
                      <span className={\`px-2.5 py-1 rounded-full text-xs font-medium border \${STATUS_STYLE[o.status]}\`}>{o.status}</span>
                    </td>
                    <td className="px-5 py-4 text-slate-500">{o.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}`,
  },
  {
    path: 'src/components/Navbar.jsx',
    code: `import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const logout = () => { localStorage.clear(); navigate('/register'); };

  return (
    <nav className="bg-slate-900/80 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold">📊</div>
          <span className="text-white font-bold text-sm">Analytics Pro</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white text-[10px] font-bold">
              {(user.name||'U')[0]}
            </div>
            <span className="text-slate-300 text-xs font-medium">{user.name || user.email || 'User'}</span>
          </div>
          <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-xs font-medium border border-red-500/30 transition-colors">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}`,
  },
  {
    path: 'server/index.js',
    code: `import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/analyticsdb');

const UserSchema = new mongoose.Schema({ name: String, email: { type: String, unique: true }, password: String }, { timestamps: true });
const OrderSchema = new mongoose.Schema({ customer: String, product: String, amount: Number, status: { type: String, default: 'Processing' } }, { timestamps: true });

const User  = mongoose.model('User', UserSchema);
const Order = mongoose.model('Order', OrderSchema);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const auth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Invalid token' }); }
};

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return res.status(400).json({ error: 'Email already exists' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !await bcrypt.compare(password, user.password)) return res.status(401).json({ error: 'Invalid credentials' });
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/orders', auth, async (req, res) => {
  try { res.json(await Order.find().sort({ createdAt: -1 }).limit(20)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/api/stats', auth, async (req, res) => {
  try {
    const [orders, customers] = await Promise.all([Order.countDocuments(), User.countDocuments()]);
    const revenueAgg = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]);
    const revenue = revenueAgg[0]?.total || 0;
    res.json({ orders, customers, revenue, growth: 12 });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get('/health', (_, res) => res.json({ status: 'ok' }));
app.listen(process.env.PORT || 5000, () => console.log('Server on port 5000'));`,
  },
  {
    path: 'server/package.json',
    code: JSON.stringify({
      name: 'backend-api', version: '1.0.0', type: 'module',
      scripts: { start: 'node index.js', dev: 'nodemon index.js' },
      dependencies: { express: '^4.18.2', cors: '^2.8.5', dotenv: '^16.3.1', mongoose: '^8.0.0', bcryptjs: '^2.4.3', jsonwebtoken: '^9.0.2' },
      devDependencies: { nodemon: '^3.0.1' },
    }, null, 2),
  },
  {
    path: '.env.example',
    code: `MONGODB_URI=mongodb://localhost:27017/analyticsdb\nJWT_SECRET=your-super-secret-key\nFRONTEND_URL=http://localhost:3000\nPORT=5000`,
  },
];

// ─── Export ──────────────────────────────────────────────────────────────────
export const SAMPLE_PROJECTS: SampleProject[] = [
  {
    id: 'sample-1',
    label: 'Admin Dashboard',
    description: 'Login + Dashboard with stats + User management table',
    prompt: 'A login page with email and password form, a dashboard with user stats, and a user list table',
    files: sample1Files,
  },
  {
    id: 'sample-2',
    label: 'Product Manager',
    description: 'Navbar + Product grid with search/filter + Add product form',
    prompt: 'Navbar with links, a product list with search, and an add product form with name, price, description',
    files: sample2Files,
  },
  {
    id: 'sample-3',
    label: 'Analytics App',
    description: 'Registration form + Analytics dashboard with orders & revenue',
    prompt: 'Registration form with name, email, password, a dashboard showing total orders and revenue',
    files: sample3Files,
  },
];

export function getSampleByPrompt(prompt: string): SampleProject | undefined {
  return SAMPLE_PROJECTS.find(s => s.prompt === prompt);
}
