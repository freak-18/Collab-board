import JSZip from 'jszip';
import type { Framework, Database } from '@/store/useAppStore';
import type { GeneratedFile } from '@/lib/claudeGenerator';

function stripFences(code: string): string {
  let result = code.replace(/^```[\w]*\n?/gm, '').replace(/^```\s*$/gm, '').trim();
  const firstValid = result.search(/^(import|export|const|function|class|\/\/)/m);
  if (firstValid > 0) result = result.slice(firstValid);
  return result;
}

function sanitizeCode(code: string): string {
  let result = code
    .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'")
    .replace(/import\s*\{?\s*API\s*\}?\s*from\s*['"][^'"]*config['"];?\n?/g, "const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';\n")
    .replace(/import\s*\{?\s*API\s*\}?\s*from\s*['"][^'"]*api['"];?\n?/g,    "const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';\n")
    .replace(/import\s*\{?\s*BASE_URL[^}]*\}?\s*from\s*['"][^'"]*['"];?\n?/g, "const API = import.meta.env.VITE_API_URL || 'http://localhost:5000';\n")
    .replace(/import\s+(\w+)\s+(\{[^}]+\})\s+from\s*(['"])/g, 'import $1, $2 from $3')
    .replace(/\bfrom(['"])/g, 'from $1')
    .replace(/from\s+['"]react-router['"](?!-)/g, "from 'react-router-dom'")
    .replace(/const\s+(\[[^\]]+\])\s+useState/g, 'const $1 = useState')
    .replace(/<BrowserRouter>/g, '<BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>')
    .replace(/window\.location\.href\s*=\s*['"]\/([\w-]+)['"];?/g, 'navigate("/$1");')
    .replace(/setItems\(res\.data\)/g,    'setItems(Array.isArray(res.data) ? res.data : (res.data?.data ?? []))')
    .replace(/setProducts\(res\.data\)/g, 'setProducts(Array.isArray(res.data) ? res.data : (res.data?.data ?? []))')
    .replace(/setUsers\(res\.data\)/g,    'setUsers(Array.isArray(res.data) ? res.data : (res.data?.data ?? []))')
    .replace(/setOrders\(res\.data\)/g,   'setOrders(Array.isArray(res.data) ? res.data : (res.data?.data ?? []))');

  if (result.includes('axios.') && !result.includes("import axios")) {
    result = "import axios from 'axios';\n" + result;
  }

  const hooks = ['useState', 'useEffect', 'useCallback', 'useMemo', 'useRef', 'useContext'];
  const usedHooks = hooks.filter(h => result.includes(`${h}(`) || result.includes(`${h},`) || result.includes(`${h} `));
  if (usedHooks.length > 0) {
    if (result.includes("from 'react'")) {
      result = result.replace(/import\s*\{([^}]*)\}\s*from\s*'react'/, (_, imports) => {
        const existing = imports.split(',').map((s: string) => s.trim()).filter(Boolean);
        const merged = [...new Set([...existing, ...usedHooks])];
        return `import { ${merged.join(', ')} } from 'react'`;
      });
    } else {
      result = `import { ${usedHooks.join(', ')} } from 'react';\n` + result;
    }
  }

  if (result.includes('navigate(') && !result.includes('useNavigate')) {
    if (result.includes("from 'react-router-dom'")) {
      result = result.replace(/import\s*\{([^}]*)\}\s*from\s*'react-router-dom'/, (_, imports) => {
        const parts = imports.split(',').map((s: string) => s.trim()).filter(Boolean);
        if (!parts.includes('useNavigate')) parts.unshift('useNavigate');
        return `import { ${parts.join(', ')} } from 'react-router-dom'`;
      });
    } else {
      result = "import { useNavigate } from 'react-router-dom';\n" + result;
    }
    if (!result.includes('useNavigate()')) {
      result = result.replace(/(export default function \w+\([^)]*\)\s*\{)/, '$1\n  const navigate = useNavigate();');
    }
  }

  return result;
}

function ensureExportDefault(code: string, componentName: string): string {
  if (code.includes('export default')) return code;
  if (code.includes(`function ${componentName}`))
    return code.replace(`function ${componentName}`, `export default function ${componentName}`);
  if (code.includes(`const ${componentName}`))
    return code.replace(`const ${componentName}`, `export default function ${componentName}`) + '\n';
  return `${code}\n\nexport default function ${componentName}() { return null; }`;
}

function generateAppJsx(files: GeneratedFile[]): string {
  const pages = files.filter(f =>
    f.path.match(/\.(jsx|tsx)$/) &&
    !f.path.includes('App.') &&
    !f.path.includes('main.') &&
    !f.path.toLowerCase().includes('navbar')
  );

  if (pages.length === 0) {
    return `import { BrowserRouter, Routes, Route } from 'react-router-dom';
export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="*" element={
          <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'linear-gradient(135deg,#0f0c29,#302b63,#24243e)',color:'white',fontFamily:'Inter,sans-serif'}}>
            <div style={{textAlign:'center'}}><div style={{fontSize:'48px',marginBottom:'16px'}}>⚡</div><h1>App Ready</h1></div>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  );
}`;
  }

  const imports = pages.map(f => {
    const name = f.path.split('/').pop()!.replace(/\.(jsx|tsx)$/, '');
    const rel  = f.path.startsWith('src/') ? f.path.slice(4) : f.path;
    return `import ${name} from './${rel}';`;
  }).join('\n');

  const routes = pages.map(f => {
    const name  = f.path.split('/').pop()!.replace(/\.(jsx|tsx)$/, '');
    const lower = name.toLowerCase();
    const path  = lower.includes('login') || lower.includes('signin') ? '/login'
      : lower.includes('register') || lower.includes('signup') ? '/register'
      : lower.includes('dashboard') || lower.includes('home') ? '/dashboard'
      : `/${lower.replace('page','').replace('list','s') || lower}`;
    return `        <Route path="${path}" element={<${name} />} />`;
  }).join('\n');

  const first     = pages[0].path.split('/').pop()!.replace(/\.(jsx|tsx)$/, '');
  const firstLow  = first.toLowerCase();
  const defPath   = firstLow.includes('login') || firstLow.includes('signin') ? '/login'
    : firstLow.includes('register') ? '/register'
    : firstLow.includes('dashboard') ? '/dashboard'
    : `/${firstLow.replace('page','') || firstLow}`;

  return `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
${imports}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Navigate to="${defPath}" replace />} />
${routes}
        <Route path="*" element={<Navigate to="${defPath}" replace />} />
      </Routes>
    </BrowserRouter>
  );
}`;
}

function patchServerCors(code: string): string {
  return code.replace(
    /app\.use\(cors\(\)\)/,
    "app.use(cors({\n  origin: process.env.FRONTEND_URL || 'http://localhost:3000',\n  credentials: true,\n}))"
  );
}

function getBackendDeps(framework: Framework, database: Database): Record<string, string> {
  return {
    [framework]: framework === 'express' ? '^4.18.2' : '^4.25.0',
    cors: '^2.8.5',
    dotenv: '^16.3.1',
    ...(database === 'mongodb'    && { mongoose: '^8.0.0' }),
    ...(database === 'mysql'      && { mysql2: '^3.6.0' }),
    ...(database === 'postgresql' && { pg: '^8.11.0' }),
    ...(database === 'sqlite'     && { sqlite3: '^5.1.6' }),
  };
}

function getEnvValues(database: Database): string {
  switch (database) {
    case 'mongodb':    return 'MONGODB_URI=mongodb://localhost:27017/mydb';
    case 'mysql':      return 'DB_HOST=localhost\nDB_USER=root\nDB_PASSWORD=\nDB_NAME=mydb';
    case 'postgresql': return 'DATABASE_URL=postgresql://user:password@localhost:5432/mydb';
    default:           return 'DATABASE_PATH=./database.db';
  }
}

function getRequirements(database: Database): string {
  switch (database) {
    case 'mongodb':    return 'Flask==3.0.0\nflask-cors\nmongoengine\npymongo\npython-dotenv';
    case 'postgresql': return 'Flask==3.0.0\nflask-cors\nflask-sqlalchemy\npsycopg2-binary\npython-dotenv';
    case 'mysql':      return 'Flask==3.0.0\nflask-cors\nflask-sqlalchemy\nmysql-connector-python\npython-dotenv';
    default:           return 'Flask==3.0.0\nflask-cors\nflask-sqlalchemy\npython-dotenv';
  }
}

export async function exportCodeAsZip(
  generatedCode: string,
  framework: Framework,
  database: Database,
  generatedFiles: GeneratedFile[] = []
) {
  const zip = new JSZip();

  const isNode   = framework === 'express' || framework === 'fastify';
  const isPython = framework === 'flask'   || framework === 'django';
  const mainFile = isNode ? 'index.js' : framework === 'django' ? 'views.py' : 'app.py';

  const envValues  = getEnvValues(database);
  const backendEnv = `PORT=5000\nJWT_SECRET=your-super-secret-key-change-in-production\n${envValues}\nFRONTEND_URL=http://localhost:3000\n`;

  // ── Separate backend vs frontend files ────────────────────────────────────
  const backendFiles  = generatedFiles.filter(f =>
    f.path.startsWith('server/') ||
    (f.path.includes('routes/') && !f.path.startsWith('src/')) ||
    (f.path.includes('models/') && !f.path.startsWith('src/')) ||
    (f.path.includes('middleware/') && !f.path.startsWith('src/'))
  );
  const frontendFiles = generatedFiles.filter(f =>
    !backendFiles.includes(f) &&
    !f.path.endsWith('package.json') &&
    !f.path.endsWith('.env') &&
    !f.path.endsWith('.env.example')
  );

  // ── backend/ ──────────────────────────────────────────────────────────────
  const backend = zip.folder('backend')!;

  if (backendFiles.length > 0) {
    for (const { path, code } of backendFiles) {
      const filePath = path.startsWith('server/') ? path.slice(7) : path;
      backend.file(filePath, stripFences(code));
    }
  } else if (generatedCode.trim()) {
    backend.file(mainFile, isNode ? patchServerCors(generatedCode) : generatedCode);
  } else {
    // Minimal fallback server so ZIP always works
    backend.file(mainFile,
      `import express from 'express';\nimport cors from 'cors';\nimport dotenv from 'dotenv';\ndotenv.config();\nconst app = express();\napp.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000', credentials: true }));\napp.use(express.json());\napp.get('/health', (_, res) => res.json({ status: 'ok' }));\napp.listen(process.env.PORT || 5000, () => console.log('Server on port 5000'));\n`
    );
  }

  if (isNode && !backendFiles.some(f => f.path.includes('package.json'))) {
    backend.file('package.json', JSON.stringify({
      name: 'backend-api', version: '1.0.0', type: 'module',
      scripts: { start: `node ${mainFile}`, dev: `nodemon ${mainFile}` },
      dependencies: {
        ...getBackendDeps(framework, database),
        bcryptjs: '^2.4.3',
        jsonwebtoken: '^9.0.2',
      },
      devDependencies: { nodemon: '^3.0.1' },
    }, null, 2));
  }

  if (isPython) backend.file('requirements.txt', getRequirements(database));

  backend.file('.env', backendEnv);
  backend.file('.env.example', backendEnv);
  backend.file('README.md',
    `# Backend API\n\n**Framework:** ${framework}\n**Database:** ${database}\n\n## Setup\n\n\`\`\`bash\n` +
    (isNode ? `npm install\nnpm run dev` : `pip install -r requirements.txt\npython ${mainFile}`) +
    `\n\`\`\`\n\nAPI runs at **http://localhost:5000**\nHealth check: **GET http://localhost:5000/health**\n\n## Environment Variables\n\nCopy \`.env.example\` to \`.env\` and fill in your values.\n`
  );

  // ── frontend/ ─────────────────────────────────────────────────────────────
  const frontend = zip.folder('frontend')!;
  const hasMain  = frontendFiles.some(f => f.path.includes('main.'));

  for (const { path, code } of frontendFiles) {
    const filePath      = path.startsWith('src/') ? path : `src/${path.split('/').pop()}`;
    const componentName = filePath.split('/').pop()!.replace(/\.(jsx|tsx)$/, '');
    const cleaned       = sanitizeCode(stripFences(code));
    const safe          = (filePath.endsWith('.jsx') || filePath.endsWith('.tsx'))
      ? ensureExportDefault(cleaned, componentName)
      : cleaned;
    frontend.file(filePath, safe);
  }

  // Guarantee App.jsx
  const appFile    = frontendFiles.find(f => f.path.includes('App.'));
  const hasValidApp = appFile ? sanitizeCode(stripFences(appFile.code)).includes('export default') : false;
  if (!hasValidApp) {
    frontend.file('src/App.jsx', generateAppJsx(frontendFiles));
  }

  // Guarantee main.jsx
  if (!hasMain) {
    frontend.file('src/main.jsx',
      `import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport App from './App';\nimport './index.css';\ncreateRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>);\n`
    );
  }

  // Guarantee at least one auth page
  const writtenPaths = new Set(frontendFiles.map(f => f.path.startsWith('src/') ? f.path : `src/${f.path.split('/').pop()}`));
  const hasAuth = [...writtenPaths].some(p => /login|register|auth|signin|signup/i.test(p));
  if (!hasAuth) {
    frontend.file('src/pages/Login.jsx',
      `import { useState } from 'react';\nimport { useNavigate } from 'react-router-dom';\nconst API = import.meta.env.VITE_API_URL || 'http://localhost:5000';\nexport default function Login() {\n  const [email, setEmail] = useState('');\n  const [password, setPassword] = useState('');\n  const [loading, setLoading] = useState(false);\n  const [error, setError] = useState('');\n  const navigate = useNavigate();\n  const handleSubmit = async (e) => {\n    e.preventDefault(); setLoading(true); setError('');\n    try {\n      const res = await fetch(API + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });\n      const data = await res.json();\n      if (!res.ok) throw new Error(data.error || 'Login failed');\n      localStorage.setItem('token', data.token);\n      navigate('/dashboard');\n    } catch (err) { setError(err.message); } finally { setLoading(false); }\n  };\n  return (\n    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 p-4">\n      <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 w-full max-w-md">\n        <h1 className="text-2xl font-bold text-white mb-6">Sign In</h1>\n        {error && <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">{error}</div>}\n        <form onSubmit={handleSubmit} className="space-y-4">\n          <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="Email" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />\n          <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="Password" className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500" />\n          <button type="submit" disabled={loading} className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-semibold disabled:opacity-50">{loading ? 'Signing in...' : 'Sign In'}</button>\n        </form>\n      </div>\n    </div>\n  );\n}\n`
    );
  }

  frontend.file('src/index.css',
    `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n*,*::before,*::after{box-sizing:border-box}\nbody{margin:0;font-family:Inter,system-ui,sans-serif;background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);min-height:100vh;color:#f1f5f9;-webkit-font-smoothing:antialiased}\na{color:inherit;text-decoration:none}\n::-webkit-scrollbar{width:6px}\n::-webkit-scrollbar-track{background:rgba(255,255,255,0.05)}\n::-webkit-scrollbar-thumb{background:rgba(139,92,246,0.5);border-radius:3px}\n`
  );

  frontend.file('index.html',
    `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8"/>\n<meta name="viewport" content="width=device-width,initial-scale=1.0"/>\n<title>App</title>\n<link rel="preconnect" href="https://fonts.googleapis.com"/>\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>\n</head>\n<body>\n<div id="root"></div>\n<script type="module" src="/src/main.jsx"></script>\n</body>\n</html>\n`
  );

  frontend.file('vite.config.js',
    `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nexport default defineConfig({\n  plugins: [react()],\n  server: {\n    port: 3000,\n    proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } },\n  },\n});\n`
  );

  frontend.file('tailwind.config.js',
    `/** @type {import('tailwindcss').Config} */\nexport default {\n  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],\n  theme: { extend: {} },\n  plugins: [],\n};\n`
  );

  frontend.file('postcss.config.js', `export default { plugins: { tailwindcss: {}, autoprefixer: {} } };\n`);
  frontend.file('.env', 'VITE_API_URL=http://localhost:5000\n');

  frontend.file('package.json', JSON.stringify({
    name: 'frontend-app', version: '1.0.0', type: 'module',
    scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
    dependencies: {
      react: '^18.3.1', 'react-dom': '^18.3.1',
      'react-router-dom': '^6.30.1', axios: '^1.7.2',
    },
    devDependencies: {
      '@vitejs/plugin-react': '^4.3.0', vite: '^5.4.0',
      tailwindcss: '^3.4.0', autoprefixer: '^10.4.0', postcss: '^8.4.0',
    },
  }, null, 2));

  frontend.file('README.md',
    `# Frontend App\n\n## Setup\n\n\`\`\`bash\nnpm install\nnpm run dev\n\`\`\`\n\nRuns on **http://localhost:3000**\n\nAll \`/api/*\` requests are proxied to the backend on **http://localhost:5000**.\n`
  );

  // ── Root README ────────────────────────────────────────────────────────────
  const allBackendCode = backendFiles.map(f => f.code).join('\n') + '\n' + generatedCode;
  const detectedRoutes = (allBackendCode.match(/app\.(get|post|put|delete|patch)\s*\(\s*['"`]([^'"`]+)['"`]/gi) || [])
    .map(r => {
      const m = r.match(/app\.(\w+)\s*\(\s*['"`]([^'"`]+)['"`]/);
      return m ? `| ${m[1].toUpperCase()} | \`${m[2]}\` | Auto-generated |` : '';
    })
    .filter(Boolean)
    // deduplicate
    .filter((v, i, a) => a.indexOf(v) === i)
    .join('\n');

  zip.file('README.md',
    `# Fullstack App — Generated by FullStack Auto Architect\n\n` +
    `## Project Structure\n\n\`\`\`\nfullstack-app/\n├── backend/   → ${framework} API server (port 5000)\n├── frontend/  → React + Vite + Tailwind CSS (port 3000)\n└── README.md\n\`\`\`\n\n` +
    `## Quick Start\n\n` +
    `### 1. Start Backend\n\`\`\`bash\ncd backend\n` +
    (isNode ? `npm install\nnpm run dev` : `pip install -r requirements.txt\npython ${mainFile}`) +
    `\n\`\`\`\n➜ API: **http://localhost:5000**\n\n` +
    `### 2. Start Frontend\n\`\`\`bash\ncd frontend\nnpm install\nnpm run dev\n\`\`\`\n➜ App: **http://localhost:3000**\n\n` +
    `## API Endpoints\n\n| Method | Path | Description |\n|--------|------|-------------|\n| GET | \`/health\` | Health check |\n` +
    (detectedRoutes ? detectedRoutes + '\n' : '') +
    `\n## Tech Stack\n- **Backend:** ${framework} + ${database}\n- **Frontend:** React 18 + Vite + Tailwind CSS + React Router v6\n- **Auth:** JWT (localStorage)\n\n---\n*Generated by FullStack Auto Architect*\n`
  );

  const blob = await zip.generateAsync({ type: 'blob' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url;
  a.download = 'fullstack-app.zip';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
