import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Copy, Check, Download, RefreshCw,
  FileCode, Globe, Zap, Smartphone, Layout, AlertCircle, Layers,
  Send, Eye, Code2, MessageSquare, Sparkles, X,
} from 'lucide-react';
import UserMenu from '@/components/UserMenu';
import Editor from '@monaco-editor/react';
import { streamClaudeGenerate, streamClaudePatch, type GeneratedFile, type GroqComponent } from '@/lib/claudeGenerator';
import {
  getFrameworkTasks,
  parseDescription,
  generateFrontendCode,
  type FrontendFramework,
  type UILibrary,
  type FrameworkTask,
  type ComponentSpec,
} from '@/lib/frontendGenerator';
import { useAppStore } from '@/store/useAppStore';
import { SAMPLE_PROJECTS, getSampleByPrompt } from '@/lib/sampleProjects';

const FRAMEWORKS: { id: FrontendFramework; label: string; sub: string }[] = [
  { id: 'react',  label: 'React',   sub: 'Vite + React' },
  { id: 'nextjs', label: 'Next.js', sub: 'App Router'   },
  { id: 'vue',    label: 'Vue 3',   sub: 'Composition API' },
];

const UI_LIBS: { id: UILibrary; label: string }[] = [
  { id: 'tailwind', label: 'Tailwind CSS' },
  { id: 'shadcn',   label: 'shadcn/ui'   },
  { id: 'plain',    label: 'Plain CSS'   },
];

const SAMPLES = [
  'A login page with email and password form, a dashboard with user stats, and a user list table',
  'Navbar with links, a product list with search, and an add product form with name, price, description',
  'Registration form with name, email, password, a dashboard showing total orders and revenue',
];

const TASK_COLORS: Record<string, string> = {
  routing: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  state:   'bg-purple-500/20 text-purple-400 border-purple-500/30',
  api:     'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  auth:    'bg-violet-500/20 text-violet-400 border-violet-500/30',
  config:  'bg-orange-500/20 text-orange-400 border-orange-500/30',
  hooks:   'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
};

const TYPE_COLORS: Record<string, string> = {
  auth:   'bg-violet-500/20 text-violet-300 border-violet-500/30',
  form:   'bg-blue-500/20 text-blue-300 border-blue-500/30',
  list:   'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  page:   'bg-orange-500/20 text-orange-300 border-orange-500/30',
  navbar: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  card:   'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
};

const TYPE_ICONS: Record<string, string> = {
  auth: '🔐', form: '📝', list: '📋', page: '📄', navbar: '🧭', card: '🃏',
};

function getLang(path: string): string {
  if (path.endsWith('.tsx') || path.endsWith('.ts')) return 'typescript';
  if (path.endsWith('.vue'))  return 'html';
  if (path.endsWith('.json')) return 'json';
  if (path.endsWith('.css'))  return 'css';
  if (path.endsWith('.html')) return 'html';
  return 'javascript';
}

function getCompFileName(spec: ComponentSpec, framework: FrontendFramework): string {
  const ext = framework === 'vue' ? '.vue' : '.jsx';
  return `${spec.name}${ext}`;
}

interface ChatMessage {
  role: 'user' | 'ai';
  text: string;
  patchedFiles?: string[];
  error?: boolean;
}

const BASE_STYLE = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,system-ui,sans-serif;min-height:100vh;color:#f1f5f9}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}.au{animation:fadeUp .4s ease both}`;

const PREVIEW_ADMIN = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><style>${BASE_STYLE}
body{background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);display:flex;align-items:center;justify-content:center;padding:24px}
.card{background:rgba(255,255,255,0.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);border-radius:24px;padding:32px;width:100%;max-width:420px}
.logo{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#7c3aed,#a855f7);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 16px}
h1{text-align:center;font-size:22px;font-weight:700;color:#fff;margin-bottom:4px}
.sub{text-align:center;font-size:13px;color:#94a3b8;margin-bottom:24px}
.tabs{display:flex;background:rgba(255,255,255,0.05);border-radius:12px;padding:4px;margin-bottom:20px}
.tab{flex:1;padding:8px;border-radius:8px;border:none;cursor:pointer;font-size:13px;font-weight:600;transition:.2s}
.tab.active{background:#7c3aed;color:#fff}
.tab:not(.active){background:transparent;color:#94a3b8}
label{display:block;font-size:12px;font-weight:500;color:#cbd5e1;margin-bottom:6px}
input{width:100%;background:rgba(255,255,255,0.1);border:1px solid rgba(255,255,255,0.2);border-radius:12px;padding:12px 16px;color:#fff;font-size:14px;margin-bottom:14px;outline:none;transition:.2s}
input:focus{border-color:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,0.2)}
.btn{width:100%;padding:13px;border-radius:12px;border:none;background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;font-size:14px;font-weight:600;cursor:pointer;margin-top:4px}
</style></head><body>
<div class="card au">
  <div class="logo">&#9889;</div>
  <h1>Welcome back</h1>
  <div class="sub">Sign in to your account to continue</div>
  <div class="tabs"><button class="tab active">Sign In</button><button class="tab">Sign Up</button></div>
  <label>Email</label><input type="email" placeholder="you@example.com" />
  <label>Password</label><input type="password" placeholder="&bull;&bull;&bull;&bull;&bull;&bull;&bull;&bull;" />
  <button class="btn">Sign In &rarr;</button>
</div>
</body></html>`;

const PREVIEW_PRODUCTS = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><style>${BASE_STYLE}
body{background:linear-gradient(135deg,#0f172a,#1e1b4b,#0f172a);padding:0}
nav{background:rgba(15,23,42,0.8);backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,0.1);padding:12px 24px;display:flex;align-items:center;gap:24px}
.brand{display:flex;align-items:center;gap:8px;font-weight:700;color:#fff;font-size:14px}
.brand-icon{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#3b82f6,#06b6d4);display:flex;align-items:center;justify-content:center;font-size:13px}
.nav-link{font-size:13px;color:#94a3b8;padding:6px 12px;border-radius:8px;cursor:pointer}
.nav-link.active{background:rgba(59,130,246,0.2);color:#93c5fd;border:1px solid rgba(59,130,246,0.3)}
.main{padding:24px;max-width:900px;margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
h1{font-size:20px;font-weight:700;color:#fff}
.add-btn{padding:9px 18px;border-radius:12px;border:none;background:linear-gradient(135deg,#3b82f6,#06b6d4);color:#fff;font-size:13px;font-weight:600;cursor:pointer}
.search{background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:12px;padding:10px 16px;color:#fff;font-size:13px;width:260px;margin-bottom:20px;outline:none}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.pcard{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:18px;transition:.2s}
.pcard:hover{background:rgba(255,255,255,0.08);transform:translateY(-2px)}
.picon{width:44px;height:44px;border-radius:12px;background:rgba(59,130,246,0.15);border:1px solid rgba(59,130,246,0.2);display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:12px}
.pname{font-size:14px;font-weight:600;color:#fff;margin-bottom:4px}
.pdesc{font-size:11px;color:#64748b;margin-bottom:12px}
.pprice{font-size:20px;font-weight:700;color:#fff;margin-bottom:4px}
.badge{display:inline-block;font-size:10px;font-weight:600;padding:3px 8px;border-radius:20px}
.in{background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.3)}
.low{background:rgba(245,158,11,0.15);color:#fbbf24;border:1px solid rgba(245,158,11,0.3)}
.out{background:rgba(239,68,68,0.15);color:#f87171;border:1px solid rgba(239,68,68,0.3)}
.actions{display:flex;gap:8px;margin-top:12px}
.edit-btn{flex:1;padding:7px;border-radius:8px;border:none;background:rgba(255,255,255,0.1);color:#fff;font-size:11px;font-weight:500;cursor:pointer}
.del-btn{padding:7px 12px;border-radius:8px;border:1px solid rgba(239,68,68,0.3);background:rgba(239,68,68,0.1);color:#f87171;font-size:11px;cursor:pointer}
</style></head><body>
<nav>
  <div class="brand"><div class="brand-icon">&#128717;</div>ShopAdmin</div>
  <div class="nav-link active">&#128717; Products</div>
  <div class="nav-link">&#10133; Add Product</div>
</nav>
<div class="main">
  <div class="top"><h1>Products <span style="font-size:13px;color:#64748b;font-weight:400">6 items</span></h1><button class="add-btn">+ Add Product</button></div>
  <input class="search" placeholder="Search products..." />
  <div class="grid au">
    <div class="pcard"><div class="picon">&#128251;</div><div class="pname">Wireless Headphones</div><div class="pdesc">Premium noise-cancelling</div><div class="pprice">$129.99</div><span class="badge in">In Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
    <div class="pcard"><div class="picon">&#9000;</div><div class="pname">Mechanical Keyboard</div><div class="pdesc">RGB backlit mechanical</div><div class="pprice">$89.99</div><span class="badge in">In Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
    <div class="pcard"><div class="picon">&#129681;</div><div class="pname">Ergonomic Chair</div><div class="pdesc">Lumbar support office chair</div><div class="pprice">$349.99</div><span class="badge low">Low Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
    <div class="pcard"><div class="picon">&#128421;</div><div class="pname">Standing Desk</div><div class="pdesc">Height-adjustable desk</div><div class="pprice">$599.99</div><span class="badge out">Out of Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
    <div class="pcard"><div class="picon">&#128279;</div><div class="pname">USB-C Hub</div><div class="pdesc">7-in-1 multiport adapter</div><div class="pprice">$49.99</div><span class="badge in">In Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
    <div class="pcard"><div class="picon">&#128444;</div><div class="pname">Monitor 4K</div><div class="pdesc">27-inch 4K IPS display</div><div class="pprice">$799.99</div><span class="badge in">In Stock</span><div class="actions"><button class="edit-btn">Edit</button><button class="del-btn">Delete</button></div></div>
  </div>
</div>
</body></html>`;

const PREVIEW_ANALYTICS = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><style>${BASE_STYLE}
body{background:linear-gradient(135deg,#0f172a,#022c22,#0f172a);padding:0}
nav{background:rgba(15,23,42,0.8);backdrop-filter:blur(20px);border-bottom:1px solid rgba(255,255,255,0.1);padding:12px 24px;display:flex;align-items:center;justify-content:space-between}
.brand{display:flex;align-items:center;gap:8px;font-weight:700;color:#fff;font-size:14px}
.brand-icon{width:28px;height:28px;border-radius:8px;background:linear-gradient(135deg,#10b981,#0d9488);display:flex;align-items:center;justify-content:center;font-size:13px}
.user-pill{display:flex;align-items:center;gap:8px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:6px 12px}
.avatar{width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,#10b981,#0d9488);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff}
.main{padding:24px;max-width:900px;margin:0 auto}
.top{display:flex;align-items:center;justify-content:space-between;margin-bottom:24px}
h1{font-size:20px;font-weight:700;color:#fff}
.periods{display:flex;gap:6px}
.period{padding:6px 12px;border-radius:10px;font-size:11px;font-weight:600;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);color:#94a3b8;cursor:pointer}
.period.active{background:rgba(16,185,129,0.2);color:#34d399;border-color:rgba(16,185,129,0.3)}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:24px}
.scard{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:18px;transition:.2s}
.scard:hover{transform:translateY(-2px)}
.sicon{width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:12px}
.sval{font-size:22px;font-weight:700;color:#fff;margin-bottom:2px}
.slabel{font-size:11px;color:#64748b;margin-bottom:6px}
.schange{font-size:11px;font-weight:600}
.up{color:#34d399}.down{color:#f87171}
.table-card{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:16px;overflow:hidden}
.table-head{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid rgba(255,255,255,0.08)}
.table-head h2{font-size:15px;font-weight:600;color:#fff}
.view-all{font-size:12px;color:#10b981;cursor:pointer}
table{width:100%;border-collapse:collapse}
th{padding:10px 20px;text-align:left;font-size:10px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;border-bottom:1px solid rgba(255,255,255,0.08)}
td{padding:12px 20px;font-size:13px;color:#cbd5e1;border-bottom:1px solid rgba(255,255,255,0.04)}
.status{display:inline-block;font-size:10px;font-weight:600;padding:3px 8px;border-radius:20px}
.delivered{background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.3)}
.shipped{background:rgba(59,130,246,0.15);color:#93c5fd;border:1px solid rgba(59,130,246,0.3)}
.processing{background:rgba(245,158,11,0.15);color:#fbbf24;border:1px solid rgba(245,158,11,0.3)}
</style></head><body>
<nav>
  <div class="brand"><div class="brand-icon">&#128202;</div>Analytics Pro</div>
  <div class="user-pill"><div class="avatar">A</div><span style="font-size:12px;color:#cbd5e1">Admin</span></div>
</nav>
<div class="main">
  <div class="top"><h1>Analytics Dashboard</h1><div class="periods"><div class="period">Today</div><div class="period">This Week</div><div class="period active">This Month</div></div></div>
  <div class="stats au">
    <div class="scard"><div class="sicon" style="background:rgba(59,130,246,0.15)">&#128230;</div><div class="sval">2,847</div><div class="slabel">Total Orders</div><div class="schange up">&#8593; +12.5% vs last period</div></div>
    <div class="scard"><div class="sicon" style="background:rgba(16,185,129,0.15)">&#128176;</div><div class="sval">$94,320</div><div class="slabel">Total Revenue</div><div class="schange up">&#8593; +8.2% vs last period</div></div>
    <div class="scard"><div class="sicon" style="background:rgba(245,158,11,0.15)">&#128722;</div><div class="sval">$33.13</div><div class="slabel">Avg Order Value</div><div class="schange down">&#8595; -2.1% vs last period</div></div>
    <div class="scard"><div class="sicon" style="background:rgba(139,92,246,0.15)">&#128101;</div><div class="sval">1,429</div><div class="slabel">Active Customers</div><div class="schange up">&#8593; +18.7% vs last period</div></div>
  </div>
  <div class="table-card au">
    <div class="table-head"><h2>Recent Orders</h2><span class="view-all">View all &rarr;</span></div>
    <table><thead><tr><th>Order ID</th><th>Customer</th><th>Product</th><th>Amount</th><th>Status</th></tr></thead>
    <tbody>
      <tr><td style="font-family:monospace;color:#94a3b8">#ORD-001</td><td style="color:#fff;font-weight:500">Alice Johnson</td><td>Wireless Headphones</td><td style="font-weight:600;color:#fff">$129.99</td><td><span class="status delivered">Delivered</span></td></tr>
      <tr><td style="font-family:monospace;color:#94a3b8">#ORD-002</td><td style="color:#fff;font-weight:500">Bob Smith</td><td>Mechanical Keyboard</td><td style="font-weight:600;color:#fff">$89.99</td><td><span class="status shipped">Shipped</span></td></tr>
      <tr><td style="font-family:monospace;color:#94a3b8">#ORD-003</td><td style="color:#fff;font-weight:500">Carol White</td><td>Ergonomic Chair</td><td style="font-weight:600;color:#fff">$349.99</td><td><span class="status processing">Processing</span></td></tr>
      <tr><td style="font-family:monospace;color:#94a3b8">#ORD-004</td><td style="color:#fff;font-weight:500">David Lee</td><td>USB-C Hub</td><td style="font-weight:600;color:#fff">$49.99</td><td><span class="status delivered">Delivered</span></td></tr>
    </tbody></table>
  </div>
</div>
</body></html>`;

function PREVIEW_GENERIC(files: GeneratedFile[]): string {
  const pages = files.filter(f => f.path.includes('/pages/')).length;
  const comps = files.filter(f => f.path.includes('/components/')).length;
  const server = files.filter(f => f.path.startsWith('server/')).length;
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"/><style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,system-ui,sans-serif;background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);min-height:100vh;display:flex;align-items:center;justify-content:center;color:#f1f5f9}.card{background:rgba(255,255,255,0.05);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.1);border-radius:24px;padding:32px;max-width:400px;width:100%;text-align:center}.logo{width:56px;height:56px;border-radius:16px;background:linear-gradient(135deg,#7c3aed,#a855f7);display:flex;align-items:center;justify-content:center;font-size:24px;margin:0 auto 16px}h1{font-size:20px;font-weight:700;color:#fff;margin-bottom:8px}.sub{font-size:13px;color:#94a3b8;margin-bottom:24px}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.stat{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:14px}.num{font-size:24px;font-weight:700;color:#a78bfa}.label{font-size:11px;color:#64748b;margin-top:4px}</style></head><body><div class="card"><div class="logo">&#9889;</div><h1>App Generated</h1><div class="sub">${files.length} files &bull; React + Express</div><div class="stats"><div class="stat"><div class="num">${pages}</div><div class="label">Pages</div></div><div class="stat"><div class="num">${comps}</div><div class="label">Components</div></div><div class="stat"><div class="num">${server}</div><div class="label">API Files</div></div></div></div></body></html>`;
}

function buildPreviewHtml(files: GeneratedFile[]): string {
  const paths = files.map(f => f.path);
  const isS2 = paths.some(p => p.includes('Products.jsx') || p.includes('AddProduct.jsx'));
  const isS3 = paths.some(p => p.includes('Register.jsx')) && paths.some(p => p.includes('Dashboard.jsx'));
  const isS1 = paths.some(p => p.includes('UserList.jsx'));

  if (isS1) return PREVIEW_ADMIN;
  if (isS2) return PREVIEW_PRODUCTS;
  if (isS3) return PREVIEW_ANALYTICS;
  return PREVIEW_GENERIC(files);
}

export default function FrontendBuilder() {
  const navigate = useNavigate();
  const [prompt, setPrompt]           = useState('');
  const [framework, setFramework]     = useState<FrontendFramework>('react');
  const [uiLibrary, setUiLibrary]     = useState<UILibrary>('tailwind');
  const [streaming, setStreaming]     = useState(false);
  const [files, setFiles]             = useState<GeneratedFile[]>([]);
  const [components, setComponents]   = useState<ComponentSpec[]>([]);
  const [selectedComp, setSelectedComp] = useState<ComponentSpec | null>(null);
  const [selectedTask, setSelectedTask] = useState<FrameworkTask | null>(null);
  const [error, setError]             = useState('');
  const [copied, setCopied]           = useState(false);
  const [copiedAll, setCopiedAll]     = useState(false);

  const [tab, setTab]                 = useState<'components' | 'setup'>('components');
  const [viewMode, setViewMode]       = useState<'single' | 'all'>('single');
  const [liveCode, setLiveCode]       = useState('');
  const [rightPanel, setRightPanel]   = useState<'code' | 'preview'>('code');
  const [chatInput, setChatInput]     = useState('');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [patching, setPatching]       = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const [chatOpen, setChatOpen]       = useState(false);

  const liveCodeRef = useRef('');
  const isStreaming = useRef(false);
  const chatEndRef  = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem('frontend_builder_prompt');
    if (saved) { setPrompt(saved); sessionStorage.removeItem('frontend_builder_prompt'); }
  }, []);

  useEffect(() => {
    if (files.length > 0) {
      setPreviewHtml(buildPreviewHtml(files));
      setChatOpen(true);
    }
  }, [files]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  const frameworkTasks = getFrameworkTasks(framework, uiLibrary);
  const setGeneratedFrontendFiles = useAppStore((s) => s.setGeneratedFrontendFiles);

  const resolveCompCode = (c: ComponentSpec): string => {
    const fname = getCompFileName(c, framework);
    const aiFile = files.find(f => f.path.endsWith(fname) || f.path.includes(c.name));
    if (aiFile) return aiFile.code;
    if (streaming && liveCode) {
      const markers = [`===FILE: src/pages/${c.name}`, `===FILE: src/components/${c.name}`];
      for (const marker of markers) {
        const idx = liveCode.indexOf(marker);
        if (idx !== -1) {
          const endIdx = liveCode.indexOf('===END===', idx);
          const slice = endIdx !== -1 ? liveCode.slice(idx, endIdx) : liveCode.slice(idx);
          const codeStart = slice.indexOf('\n');
          return codeStart !== -1 ? slice.slice(codeStart + 1) : slice;
        }
      }
      return liveCode;
    }
    return generateFrontendCode(c, framework, uiLibrary);
  };

  const singleCode = selectedTask
    ? selectedTask.code
    : selectedComp
      ? resolveCompCode(selectedComp)
      : streaming ? liveCode || '// Generating...' : '';

  const frontendFiles = files.filter(f => f.path.startsWith('src/') || f.path === 'index.html' || f.path === 'vite.config.js' || f.path === 'vite.config.ts' || f.path === 'package.json');

  const allCode = frontendFiles.length > 0
    ? frontendFiles.map(f => `// ===== ${f.path} =====\n${f.code}`).join('\n\n')
    : streaming && liveCode
      ? liveCode
      : components.map(c => `// ===== ${getCompFileName(c, framework)} =====\n${generateFrontendCode(c, framework, uiLibrary)}`).join('\n\n');

  const displayCode  = viewMode === 'all' ? allCode : singleCode;
  const displayLang  = selectedTask ? getLang(selectedTask.file) : selectedComp ? getLang(getCompFileName(selectedComp, framework)) : 'javascript';
  const displayLabel = selectedTask
    ? selectedTask.file
    : selectedComp
      ? (files.find(f => f.path.includes(selectedComp.name))?.path ?? `src/pages/${getCompFileName(selectedComp, framework)}`)
      : '';

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isStreaming.current) return;
    isStreaming.current = true;
    setStreaming(true);
    setError('');
    setFiles([]);
    setComponents([]);
    setChatHistory([]);
    setChatOpen(false);
    liveCodeRef.current = '';
    setLiveCode('');
    setSelectedTask(null);
    setViewMode('single');
    setTab('components');

    const parsed: ComponentSpec[] = parseDescription(prompt);
    setComponents(parsed);
    setSelectedComp(parsed[0] ?? null);

    const groqComponents: GroqComponent[] = parsed.map(c => ({
      name: c.name,
      type: c.type as GroqComponent['type'],
      route: c.route || `/${c.name.toLowerCase()}`,
      apiEndpoint: c.apiEndpoint || `/api/${c.name.toLowerCase()}`,
      fields: c.fields || [],
      description: c.description || c.name,
    }));

    try {
      const result = await streamClaudeGenerate(
        prompt, framework, uiLibrary, groqComponents,
        (chunk) => { liveCodeRef.current += chunk; setLiveCode(liveCodeRef.current); },
        (msg) => setError(`Generation failed: ${msg}. Showing local templates.`)
      );
      if (result.length > 0) {
        setFiles(result);
        setGeneratedFrontendFiles(result);
        const genComps: ComponentSpec[] = result
          .filter(f => f.path.startsWith('src/pages/') || f.path.startsWith('src/components/'))
          .map(f => {
            const name = f.path.split('/').pop()!.replace(/\.(jsx|tsx|vue|js)$/, '');
            return parsed.find(c => c.name === name) ?? {
              name, type: 'page' as const,
              route: `/${name.toLowerCase()}`,
              apiEndpoint: `/api/${name.toLowerCase()}`,
              description: name,
            };
          });
        const merged = [...parsed, ...genComps.filter(gc => !parsed.find(p => p.name === gc.name))];
        setComponents(merged);
        setSelectedComp(prev => prev ?? merged[0] ?? null);
      }
    } finally {
      isStreaming.current = false;
      setStreaming(false);
    }
  }, [prompt, framework, uiLibrary, setGeneratedFrontendFiles]);

  const loadSample = useCallback((samplePrompt: string) => {
    const sample = getSampleByPrompt(samplePrompt);
    if (!sample) { setPrompt(samplePrompt); return; }
    setPrompt(sample.prompt);
    setStreaming(false);
    setError('');
    setChatHistory([]);
    liveCodeRef.current = '';
    setLiveCode('');
    setSelectedTask(null);
    setViewMode('single');
    setTab('components');
    setRightPanel('code');
    // Build component specs from files
    const parsed = parseDescription(sample.prompt);
    const genComps: ComponentSpec[] = sample.files
      .filter(f => f.path.startsWith('src/pages/') || f.path.startsWith('src/components/'))
      .map(f => {
        const name = f.path.split('/').pop()!.replace(/\.(jsx|tsx|vue|js)$/, '');
        return parsed.find(c => c.name === name) ?? {
          name, type: 'page' as const,
          route: `/${name.toLowerCase()}`,
          apiEndpoint: `/api/${name.toLowerCase()}`,
          description: name,
        };
      });
    const merged = [...parsed, ...genComps.filter(gc => !parsed.find(p => p.name === gc.name))];
    setComponents(merged);
    setSelectedComp(merged[0] ?? null);
    setFiles(sample.files);
    setGeneratedFrontendFiles(sample.files);
    setChatOpen(true);
  }, [setGeneratedFrontendFiles]);

  const handlePatch = useCallback(async () => {
    if (!chatInput.trim() || patching || files.length === 0) return;
    const instruction = chatInput.trim();
    setChatInput('');
    setPatching(true);
    setChatHistory(h => [...h, { role: 'user', text: instruction }]);

    try {
      const patched = await streamClaudePatch(
        instruction, files, framework, uiLibrary,
        () => {},
        (msg) => {
          setChatHistory(h => [...h, { role: 'ai', text: `Error: ${msg}`, error: true }]);
        }
      );
      if (patched.length > 0) {
        const merged = files.map(f => patched.find(p => p.path === f.path) ?? f);
        patched.forEach(p => { if (!merged.find(f => f.path === p.path)) merged.push(p); });
        setFiles(merged);
        setGeneratedFrontendFiles(merged);
        const names = patched.map(p => p.path.split('/').pop()!).join(', ');
        setChatHistory(h => [...h, {
          role: 'ai',
          text: `Updated ${patched.length} file${patched.length > 1 ? 's' : ''}: ${names}`,
          patchedFiles: patched.map(p => p.path),
        }]);
      } else {
        setChatHistory(h => [...h, { role: 'ai', text: 'No changes needed for that request.' }]);
      }
    } finally {
      setPatching(false);
    }
  }, [chatInput, patching, files, framework, uiLibrary, setGeneratedFrontendFiles]);

  const handleCopy    = () => { navigator.clipboard.writeText(displayCode); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const handleCopyAll = () => { navigator.clipboard.writeText(allCode); setCopiedAll(true); setTimeout(() => setCopiedAll(false), 2000); };

  const handleSave    = () => {
    const name = selectedTask ? selectedTask.file.split('/').pop()! : selectedComp ? getCompFileName(selectedComp, framework) : 'output.jsx';
    const blob = new Blob([displayCode], { type: 'text/plain' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };
  const totalLines = frontendFiles.length > 0
    ? frontendFiles.reduce((a, f) => a + f.code.split('\n').length, 0)
    : components.reduce((acc, c) => acc + generateFrontendCode(c, framework, uiLibrary).split('\n').length, 0);

  const done = !streaming && (components.length > 0 || files.length > 0);

  return (
    <div className="h-screen flex flex-col bg-[#0f1117] text-foreground overflow-hidden">

      {/* Header */}
      <header className="flex items-center justify-between px-5 py-2.5 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/')} className="p-1.5 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
            <Layout className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">Frontend Builder</p>
            <p className="text-[10px] text-muted-foreground leading-tight">Describe your UI — Get production-ready components</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded border border-border">v2.0</span>
          <UserMenu />
        </div>
      </header>

      {/* Framework / UI toolbar */}
      <div className="flex items-center gap-4 px-5 py-2 border-b border-border bg-card/60 shrink-0 text-xs">
        <span className="text-muted-foreground font-medium">Framework:</span>
        <div className="flex gap-1">
          {FRAMEWORKS.map(f => (
            <button key={f.id} onClick={() => setFramework(f.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium border transition-all ${
                framework === f.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:border-primary/40'
              }`}>
              {f.label}
              <span className={`text-[9px] ${framework === f.id ? 'text-primary-foreground/70' : 'text-muted-foreground/60'}`}>{f.sub}</span>
            </button>
          ))}
        </div>
        <div className="w-px h-4 bg-border" />
        <span className="text-muted-foreground font-medium">UI:</span>
        <div className="flex gap-1">
          {UI_LIBS.map(u => (
            <button key={u.id} onClick={() => setUiLibrary(u.id)}
              className={`px-2.5 py-1 rounded-md font-medium border transition-all ${
                uiLibrary === u.id ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:border-primary/40'
              }`}>
              {u.label}
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-3 text-muted-foreground">
          <span className="flex items-center gap-1"><Smartphone className="w-3 h-3" /> Mobile-ready</span>
        </div>
      </div>

      {/* Main area — grows to fill remaining height */}
      <div className="flex-1 flex overflow-hidden min-h-0">

        {/* ── Panel 1: Prompt ── */}
        <div className="w-[220px] shrink-0 border-r border-border flex flex-col bg-card/30">
          <div className="px-4 py-3 border-b border-border shrink-0">
            <p className="text-xs font-semibold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-violet-400" /> Describe Your App
            </p>
          </div>
          <div className="flex-1 flex flex-col p-3 gap-3 min-h-0">
            <textarea
              className="flex-1 bg-muted/20 text-xs text-foreground p-3 rounded-lg border border-border resize-none focus:outline-none focus:border-primary/50 placeholder:text-muted-foreground/40 font-mono leading-relaxed min-h-0"
              placeholder="Describe your UI..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleGenerate(); }}
              spellCheck={false}
              disabled={streaming}
            />
            {error && (
              <div className="flex items-start gap-1.5 p-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-[10px] shrink-0">
                <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />{error}
              </div>
            )}
            <div className="space-y-2 shrink-0">
              <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider px-1">Quick Samples</p>
              {SAMPLE_PROJECTS.map((s) => (
                <button key={s.id}
                  onClick={() => loadSample(s.prompt)}
                  className="w-full text-left px-3 py-2.5 rounded-xl border border-border hover:border-primary/40 hover:bg-muted/30 transition-all group">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="ml-auto text-[8px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold shrink-0">READY</span>
                  </div>
                  <p className="text-[9px] text-muted-foreground/70 leading-relaxed line-clamp-2">{s.description}</p>
                </button>
              ))}
            </div>
            <button
              onClick={handleGenerate}
              disabled={!prompt.trim() || streaming}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-violet-600 to-pink-600 text-white text-xs font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
            >
              {streaming
                ? <><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Generating...</>
                : <><Layers className="w-3.5 h-3.5" /> Generate</>
              }
            </button>
          </div>
        </div>

        {/* ── Panel 2: Components / Setup ── */}
        <div className="w-[240px] shrink-0 border-r border-border flex flex-col bg-card/20">
          <div className="flex border-b border-border shrink-0">
            <button onClick={() => setTab('components')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                tab === 'components' ? 'text-foreground border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
              }`}>
              <Layers className="w-3.5 h-3.5" />
              Components
              {components.length > 0 && (
                <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/20 text-primary font-semibold">{components.length}</span>
              )}
            </button>
            <button onClick={() => setTab('setup')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                tab === 'setup' ? 'text-foreground border-b-2 border-primary' : 'text-muted-foreground hover:text-foreground'
              }`}>
              <Zap className="w-3.5 h-3.5" />
              Setup
              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted text-muted-foreground font-semibold">{frameworkTasks.length}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {tab === 'components' ? (
              components.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-3 p-6 text-center">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                    <FileCode className="w-5 h-5 text-violet-400" />
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {streaming ? 'Parsing your app...' : 'Describe your app and click Generate'}
                  </p>
                  {streaming && (
                    <div className="flex gap-1">
                      {[0,1,2].map(i => (
                        <div key={i} className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {components.map((c, i) => {
                    const fname  = getCompFileName(c, framework);
                    const hasAI  = files.some(f => f.path.endsWith(fname) || f.path.includes(c.name));
                    const isLive = streaming && liveCode.includes(c.name);
                    return (
                      <button key={i}
                        onClick={() => { setSelectedComp(c); setSelectedTask(null); setViewMode('single'); setRightPanel('code'); }}
                        className={`w-full text-left p-3 rounded-xl border transition-all ${
                          selectedComp?.name === c.name && !selectedTask
                            ? 'border-primary/50 bg-primary/5'
                            : 'border-border hover:border-primary/30 hover:bg-muted/20'
                        }`}>
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-base leading-none">{TYPE_ICONS[c.type] || '📄'}</span>
                          <span className="text-xs font-semibold text-foreground truncate">{c.name}</span>
                          {hasAI  && <span className="ml-auto shrink-0 text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-bold">AI</span>}
                          {!hasAI && isLive && <span className="ml-auto shrink-0 text-[8px] text-violet-400 animate-pulse font-medium">live</span>}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${TYPE_COLORS[c.type] || TYPE_COLORS.page}`}>
                            {c.type}
                          </span>
                          {c.route && <span className="text-[9px] text-muted-foreground/60 font-mono truncate">{c.route}</span>}
                        </div>
                        {c.fields && c.fields.length > 0 && (
                          <p className="text-[9px] text-muted-foreground/50 mt-1 truncate">
                            {c.fields.slice(0, 4).join(', ')}{c.fields.length > 4 ? '...' : ''}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              )
            ) : (
              <div className="p-2 space-y-1">
                {frameworkTasks.map(task => (
                  <button key={task.id}
                    onClick={() => {
                      const genFile = files.find(f => f.path === task.file || f.path.endsWith(task.file.split('/').pop()!));
                      setSelectedTask(genFile ? { ...task, code: genFile.code } : task);
                      setSelectedComp(null);
                      setViewMode('single');
                      setRightPanel('code');
                    }}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      selectedTask?.id === task.id
                        ? 'border-primary/50 bg-primary/5'
                        : 'border-border hover:border-primary/30 hover:bg-muted/20'
                    }`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-xs font-semibold text-foreground">{task.label}</p>
                      {files.some(f => f.path === task.file || f.path.endsWith(task.file.split('/').pop()!)) && (
                        <span className="text-[8px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-bold">AI</span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full border font-medium ${TASK_COLORS[task.category]}`}>
                        {task.category}
                      </span>
                      <span className="text-[9px] text-muted-foreground/50 font-mono truncate">{task.file}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Panel 3: Code / Preview ── */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">

          {/* Panel 3 toolbar */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card shrink-0">
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-border overflow-hidden text-xs font-medium">
                <button onClick={() => setRightPanel('code')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors ${
                    rightPanel === 'code' ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'
                  }`}>
                  <Code2 className="w-3 h-3" /> Code
                </button>
                <button onClick={() => setRightPanel('preview')} disabled={files.length === 0}
                  className={`flex items-center gap-1.5 px-3 py-1.5 transition-colors disabled:opacity-40 ${
                    rightPanel === 'preview' ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'
                  }`}>
                  <Eye className="w-3 h-3" /> Preview
                </button>
              </div>
              {rightPanel === 'code' && displayLabel && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground truncate max-w-[180px]">
                  {displayLabel}
                </span>
              )}
              {streaming && <span className="text-[10px] text-violet-400 animate-pulse font-medium">streaming...</span>}
              {patching  && <span className="text-[10px] text-amber-400 animate-pulse font-medium">patching...</span>}
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-lg border border-border overflow-hidden text-xs font-medium">
                <button onClick={() => setViewMode('single')}
                  className={`px-3 py-1.5 transition-colors ${viewMode === 'single' ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'}`}>
                  Single
                </button>
                <button onClick={() => { setViewMode('all'); if (allCode) handleCopyAll(); }}
                  className={`px-3 py-1.5 transition-colors ${viewMode === 'all' ? 'bg-primary text-primary-foreground' : 'bg-muted/40 text-muted-foreground hover:text-foreground'}`}>
                  {copiedAll ? 'Copied!' : 'All Files'}
                </button>
              </div>
              <div className="w-px h-4 bg-border" />
              <button onClick={handleGenerate} disabled={!prompt.trim() || streaming}
                className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground disabled:opacity-40" title="Regenerate">
                <RefreshCw className={`w-3.5 h-3.5 ${streaming ? 'animate-spin' : ''}`} />
              </button>
              <button onClick={handleCopy} disabled={!displayCode}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-muted transition-colors text-xs text-muted-foreground hover:text-foreground disabled:opacity-40">
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button onClick={handleSave} disabled={!displayCode}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-muted transition-colors text-xs text-muted-foreground hover:text-foreground disabled:opacity-40">
                <Download className="w-3.5 h-3.5" /> Save
              </button>

            </div>
          </div>

          {/* Code editor or preview iframe */}
          <div className="flex-1 min-h-0 overflow-hidden">
            {rightPanel === 'preview' ? (
              <iframe
                srcDoc={previewHtml}
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin"
                title="Live Preview"
              />
            ) : !streaming && !displayCode ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/20 to-pink-500/20 flex items-center justify-center">
                  <FileCode className="w-7 h-7 text-violet-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold mb-1">Ready to build</p>
                  <p className="text-xs text-muted-foreground max-w-xs">Describe any app in the left panel and click Generate</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {[
                    { icon: Globe,      label: 'React / Next.js / Vue' },
                    { icon: Zap,        label: 'Full working code'     },
                    { icon: Smartphone, label: 'Responsive'            },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                      <Icon className="w-3.5 h-3.5 text-primary" />{label}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <Editor
                height="100%"
                language={displayLang}
                value={displayCode}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 12,
                  fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
                  scrollBeyondLastLine: false,
                  padding: { top: 12 },
                  lineNumbers: 'on',
                  renderLineHighlight: 'none',
                  overviewRulerBorder: false,
                  wordWrap: 'on',
                }}
              />
            )}
          </div>

          {/* Status bar */}
          {done && (
            <div className="flex items-center gap-4 px-4 py-1.5 border-t border-border bg-card text-[10px] text-muted-foreground shrink-0">
              <span>{components.length} component{components.length !== 1 ? 's' : ''}</span>
              <span>&lt;/&gt; {totalLines} lines</span>
              <span>{FRAMEWORKS.find(f => f.id === framework)?.label} · {UI_LIBS.find(u => u.id === uiLibrary)?.label}</span>
              <span className="ml-auto text-emerald-500 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Ready to use
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Iterative Chat — fixed bottom drawer, appears after generation ── */}
      {done && (
        <div className={`shrink-0 border-t border-border bg-[#0d0f14] transition-all duration-300 ${chatOpen ? 'h-[220px]' : 'h-[40px]'}`}>

          {/* Chat header / toggle bar */}
          <div
            className="flex items-center gap-2 px-4 h-10 cursor-pointer select-none hover:bg-muted/20 transition-colors"
            onClick={() => setChatOpen(o => !o)}
          >
            <MessageSquare className="w-3.5 h-3.5 text-violet-400 shrink-0" />
            <span className="text-xs font-semibold text-foreground">Refine with AI</span>
            <span className="text-[10px] text-muted-foreground ml-1">— ask to change anything in your app</span>
            {chatHistory.length > 0 && (
              <span className="ml-2 text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30 font-semibold">
                {chatHistory.length}
              </span>
            )}
            {patching && <span className="ml-2 text-[10px] text-amber-400 animate-pulse font-medium">patching...</span>}
            <span className="ml-auto text-muted-foreground text-[10px]">{chatOpen ? '▼' : '▲'}</span>
          </div>

          {/* Chat body — only rendered when open */}
          {chatOpen && (
            <div className="flex h-[180px] border-t border-border">

              {/* Messages area */}
              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
                  {chatHistory.length === 0 ? (
                    <div className="flex items-center gap-6 h-full py-2">
                      {[
                        'add a dark mode toggle',
                        'add search to the list',
                        'improve the navbar design',
                        'add form validation',
                      ].map(s => (
                        <button key={s} onClick={() => setChatInput(s)}
                          className="shrink-0 text-[10px] px-3 py-1.5 rounded-lg bg-muted/30 hover:bg-muted/50 border border-border text-muted-foreground hover:text-foreground transition-colors">
                          {s}
                        </button>
                      ))}
                    </div>
                  ) : (
                    chatHistory.map((msg, i) => (
                      <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.role === 'ai' && (
                          <div className="w-5 h-5 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shrink-0 mt-0.5">
                            <Sparkles className="w-2.5 h-2.5 text-white" />
                          </div>
                        )}
                        <div className={`max-w-[70%] rounded-xl px-3 py-2 text-[11px] leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-violet-600/25 text-violet-100 border border-violet-500/30'
                            : msg.error
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                              : 'bg-muted/40 text-foreground border border-border'
                        }`}>
                          <p>{msg.text}</p>
                          {msg.patchedFiles && msg.patchedFiles.length > 0 && (
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {msg.patchedFiles.map(p => (
                                <span key={p} className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-mono">
                                  {p.split('/').pop()}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {msg.role === 'user' && (
                          <div className="w-5 h-5 rounded-full bg-muted border border-border flex items-center justify-center shrink-0 mt-0.5 text-[9px]">
                            U
                          </div>
                        )}
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Input row */}
                <div className="px-4 py-2 border-t border-border flex items-center gap-2 shrink-0">
                  <input
                    className="flex-1 bg-muted/20 text-xs text-foreground px-3 py-2 rounded-lg border border-border focus:outline-none focus:border-violet-500/50 placeholder:text-muted-foreground/40 transition-colors"
                    placeholder="e.g. add dark mode toggle, fix the login form, add search bar..."
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handlePatch(); } }}
                    disabled={patching}
                  />
                  <button
                    onClick={handlePatch}
                    disabled={!chatInput.trim() || patching || files.length === 0}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
                  >
                    {patching
                      ? <><RefreshCw className="w-3 h-3 animate-spin" /> Patching</>
                      : <><Send className="w-3 h-3" /> Apply</>
                    }
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
