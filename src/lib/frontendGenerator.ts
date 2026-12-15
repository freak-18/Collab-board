export type FrontendFramework = 'react' | 'nextjs' | 'vue';
export type UILibrary = 'tailwind' | 'shadcn' | 'plain';

export interface AppStructureFile {
  path: string;
  code: string;
  description: string;
  category: 'structure' | 'config' | 'entry' | 'style';
}

export function getAppStructure(framework: FrontendFramework, uiLibrary: UILibrary): AppStructureFile[] {
  const common: AppStructureFile[] = [
    {
      path: 'FOLDER_STRUCTURE.md',
      category: 'structure',
      description: 'Recommended folder layout',
      code: framework === 'nextjs'
        ? `# Next.js App Structure\n\n\`\`\`\nmy-app/\n├── app/\n│   ├── layout.tsx\n│   ├── page.tsx\n│   ├── globals.css\n│   ├── (auth)/\n│   │   ├── login/page.tsx\n│   │   └── register/page.tsx\n│   └── dashboard/\n│       └── page.tsx\n├── components/\n│   ├── ui/\n│   └── shared/\n├── lib/\n│   ├── api.ts\n│   └── utils.ts\n├── public/\n├── .env.local\n├── next.config.js\n└── package.json\n\`\`\``
        : framework === 'vue'
        ? `# Vue 3 App Structure\n\n\`\`\`\nmy-app/\n├── src/\n│   ├── main.js\n│   ├── App.vue\n│   ├── router/\n│   │   └── index.js\n│   ├── stores/\n│   │   └── auth.js\n│   ├── views/\n│   │   ├── Dashboard.vue\n│   │   └── AuthPage.vue\n│   ├── components/\n│   │   └── shared/\n│   ├── composables/\n│   │   └── useFetch.js\n│   └── assets/\n├── public/\n├── .env\n├── vite.config.js\n└── package.json\n\`\`\``
        : `# React App Structure\n\n\`\`\`\nmy-app/\n├── src/\n│   ├── main.jsx\n│   ├── App.jsx\n│   ├── index.css\n│   ├── pages/\n│   │   ├── Dashboard.jsx\n│   │   └── AuthPage.jsx\n│   ├── components/\n│   │   └── Navbar.jsx\n│   ├── context/\n│   │   └── AuthContext.jsx\n│   ├── hooks/\n│   │   └── useFetch.js\n│   ├── store/\n│   │   └── useAppStore.js\n│   └── lib/\n│       └── api.js\n├── public/\n├── .env\n├── vite.config.js\n└── package.json\n\`\`\``,
    },
    {
      path: 'package.json',
      category: 'config',
      description: 'Dependencies & scripts',
      code: framework === 'nextjs'
        ? `{\n  "name": "my-app",\n  "version": "0.1.0",\n  "private": true,\n  "scripts": {\n    "dev": "next dev",\n    "build": "next build",\n    "start": "next start"\n  },\n  "dependencies": {\n    "next": "14.2.0",\n    "react": "^18",\n    "react-dom": "^18"${uiLibrary === 'tailwind' || uiLibrary === 'shadcn' ? ',\n    "tailwindcss": "^3",\n    "@tailwindcss/forms": "^0.5"' : ''}${uiLibrary === 'shadcn' ? ',\n    "@radix-ui/react-dialog": "^1",\n    "class-variance-authority": "^0.7",\n    "clsx": "^2",\n    "lucide-react": "^0.400"' : ''}\n  },\n  "devDependencies": {\n    "typescript": "^5",\n    "@types/node": "^20",\n    "@types/react": "^18"\n  }\n}`
        : framework === 'vue'
        ? `{\n  "name": "my-app",\n  "version": "0.0.0",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": {\n    "vue": "^3.4.0",\n    "vue-router": "^4.3.0",\n    "pinia": "^2.1.0"${uiLibrary === 'tailwind' || uiLibrary === 'shadcn' ? ',\n    "tailwindcss": "^3"' : ''}\n  },\n  "devDependencies": {\n    "@vitejs/plugin-vue": "^5.0.0",\n    "vite": "^5.0.0"\n  }\n}`
        : `{\n  "name": "my-app",\n  "version": "0.0.0",\n  "scripts": {\n    "dev": "vite",\n    "build": "vite build",\n    "preview": "vite preview"\n  },\n  "dependencies": {\n    "react": "^18.3.0",\n    "react-dom": "^18.3.0",\n    "react-router-dom": "^6.26.0",\n    "zustand": "^4.5.0"${uiLibrary === 'tailwind' || uiLibrary === 'shadcn' ? ',\n    "tailwindcss": "^3"' : ''}${uiLibrary === 'shadcn' ? ',\n    "@radix-ui/react-dialog": "^1",\n    "lucide-react": "^0.400",\n    "clsx": "^2"' : ''}\n  },\n  "devDependencies": {\n    "@vitejs/plugin-react": "^4.3.0",\n    "vite": "^5.0.0"\n  }\n}`,
    },
    {
      path: framework === 'nextjs' ? 'app/globals.css' : 'src/index.css',
      category: 'style',
      description: 'Global styles',
      code: uiLibrary === 'plain'
        ? `* { box-sizing: border-box; margin: 0; padding: 0; }\nbody { font-family: system-ui, sans-serif; background: #f9fafb; color: #111827; }\na { color: inherit; text-decoration: none; }\nbutton { cursor: pointer; }`
        : `@tailwind base;\n@tailwind components;\n@tailwind utilities;\n\n:root {\n  --background: 0 0% 100%;\n  --foreground: 222.2 84% 4.9%;\n}\n\nbody {\n  @apply bg-background text-foreground;\n}`,
    },
    {
      path: framework === 'nextjs' ? 'next.config.js' : 'vite.config.js',
      category: 'config',
      description: framework === 'nextjs' ? 'Next.js config' : 'Vite config',
      code: framework === 'nextjs'
        ? `/** @type {import('next').NextConfig} */\nconst nextConfig = {\n  reactStrictMode: true,\n};\n\nmodule.exports = nextConfig;`
        : framework === 'vue'
        ? `import { defineConfig } from 'vite';\nimport vue from '@vitejs/plugin-vue';\nimport path from 'path';\n\nexport default defineConfig({\n  plugins: [vue()],\n  resolve: { alias: { '@': path.resolve(__dirname, './src') } },\n  server: { port: 3000, proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },\n});`
        : `import { defineConfig } from 'vite';\nimport react from '@vitejs/plugin-react';\nimport path from 'path';\n\nexport default defineConfig({\n  plugins: [react()],\n  resolve: { alias: { '@': path.resolve(__dirname, './src') } },\n  server: { port: 3000, proxy: { '/api': { target: 'http://localhost:5000', changeOrigin: true } } },\n});`,
    },
    {
      path: framework === 'nextjs' ? 'app/layout.tsx' : framework === 'vue' ? 'src/App.vue' : 'src/main.jsx',
      category: 'entry',
      description: 'App entry point',
      code: framework === 'nextjs'
        ? `import type { Metadata } from 'next';\nimport './globals.css';\n\nexport const metadata: Metadata = { title: 'My App', description: 'Built with Frontend Builder' };\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang="en">\n      <body>{children}</body>\n    </html>\n  );\n}`
        : framework === 'vue'
        ? `<template>\n  <RouterView />\n</template>\n\n<script setup>\nimport { RouterView } from 'vue-router';\n</script>`
        : `import { StrictMode } from 'react';\nimport { createRoot } from 'react-dom/client';\nimport { BrowserRouter } from 'react-router-dom';\nimport App from './App';\nimport './index.css';\n\ncreateRoot(document.getElementById('root')).render(\n  <StrictMode>\n    <BrowserRouter>\n      <App />\n    </BrowserRouter>\n  </StrictMode>\n);`,
    },
  ];
  return common;
}

export interface FrameworkTask {
  id: string;
  label: string;
  category: 'routing' | 'state' | 'api' | 'auth' | 'config' | 'hooks';
  file: string;
  code: string;
}

export function getFrameworkTasks(framework: FrontendFramework, uiLibrary: UILibrary): FrameworkTask[] {
  const tasks: FrameworkTask[] = [];

  if (framework === 'react') {
    tasks.push(
      {
        id: 'router-setup',
        label: 'Router Setup',
        category: 'routing',
        file: 'src/main.jsx',
        code: `import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/*" element={<App />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>
);`,
      },
      {
        id: 'app-routes',
        label: 'App Routes',
        category: 'routing',
        file: 'src/App.jsx',
        code: `import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import AuthPage from './pages/AuthPage';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
}`,
      },
      {
        id: 'api-client',
        label: 'API Client',
        category: 'api',
        file: 'src/lib/api.js',
        code: `const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: \`Bearer \${token}\` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  get:    (path)         => request(path),
  post:   (path, body)   => request(path, { method: 'POST',   body: JSON.stringify(body) }),
  put:    (path, body)   => request(path, { method: 'PUT',    body: JSON.stringify(body) }),
  delete: (path)         => request(path, { method: 'DELETE' }),
};`,
      },
      {
        id: 'auth-context',
        label: 'Auth Context',
        category: 'auth',
        file: 'src/context/AuthContext.jsx',
        code: `import { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/api/auth/me')
        .then(data => setUser(data.user))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/api/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);`,
      },
      {
        id: 'use-fetch',
        label: 'useFetch Hook',
        category: 'hooks',
        file: 'src/hooks/useFetch.js',
        code: `import { useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

export function useFetch(path) {
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.get(path);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => { fetch(); }, [fetch]);

  return { data, loading, error, refetch: fetch };
}`,
      },
      {
        id: 'zustand-store',
        label: 'Zustand Store',
        category: 'state',
        file: 'src/store/useAppStore.js',
        code: `import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
  user: null,
  notifications: [],
  sidebarOpen: true,

  setUser: (user) => set({ user }),
  toggleSidebar: () => set(s => ({ sidebarOpen: !s.sidebarOpen })),
  addNotification: (msg) => set(s => ({
    notifications: [...s.notifications, { id: Date.now(), msg }],
  })),
  clearNotification: (id) => set(s => ({
    notifications: s.notifications.filter(n => n.id !== id),
  })),
}));`,
      },
      {
        id: 'env-config',
        label: 'Env Config',
        category: 'config',
        file: '.env',
        code: `VITE_API_URL=http://localhost:5000`,
      },
      {
        id: 'vite-config',
        label: 'Vite Config',
        category: 'config',
        file: 'vite.config.js',
        code: `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});`,
      }
    );
  }

  if (framework === 'nextjs') {
    tasks.push(
      {
        id: 'next-layout',
        label: 'Root Layout',
        category: 'routing',
        file: 'app/layout.tsx',
        code: `import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'My App',
  description: 'Generated by Frontend Builder',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}`,
      },
      {
        id: 'next-middleware',
        label: 'Auth Middleware',
        category: 'auth',
        file: 'middleware.ts',
        code: `import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED = ['/dashboard', '/profile', '/settings'];

export function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  if (PROTECTED.some(p => pathname.startsWith(p)) && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next|api|favicon).*)'] };`,
      },
      {
        id: 'next-api-client',
        label: 'API Client',
        category: 'api',
        file: 'lib/api.ts',
        code: `const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(BASE_URL + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  get:    <T>(path: string)              => request<T>(path),
  post:   <T>(path: string, body: unknown) => request<T>(path, { method: 'POST',   body: JSON.stringify(body) }),
  put:    <T>(path: string, body: unknown) => request<T>(path, { method: 'PUT',    body: JSON.stringify(body) }),
  delete: <T>(path: string)              => request<T>(path, { method: 'DELETE' }),
};`,
      },
      {
        id: 'next-server-action',
        label: 'Server Actions',
        category: 'api',
        file: 'app/actions.ts',
        code: `'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData) {
  const email    = formData.get('email') as string;
  const password = formData.get('password') as string;

  const res = await fetch(\`\${process.env.API_URL}/api/auth/login\`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) throw new Error('Invalid credentials');
  const { token } = await res.json();

  cookies().set('token', token, { httpOnly: true, secure: true, sameSite: 'lax' });
  redirect('/dashboard');
}

export async function logoutAction() {
  cookies().delete('token');
  redirect('/login');
}`,
      },
      {
        id: 'next-env',
        label: 'Env Config',
        category: 'config',
        file: '.env.local',
        code: `NEXT_PUBLIC_API_URL=http://localhost:5000
API_URL=http://localhost:5000
NEXTAUTH_SECRET=your-secret-here`,
      }
    );
  }

  if (framework === 'vue') {
    tasks.push(
      {
        id: 'vue-router',
        label: 'Vue Router',
        category: 'routing',
        file: 'src/router/index.js',
        code: `import { createRouter, createWebHistory } from 'vue-router';
import Dashboard from '../views/Dashboard.vue';
import AuthPage  from '../views/AuthPage.vue';

const routes = [
  { path: '/',          redirect: '/dashboard' },
  { path: '/login',     component: AuthPage },
  {
    path: '/dashboard',
    component: Dashboard,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token');
  if (to.meta.requiresAuth && !token) next('/login');
  else next();
});

export default router;`,
      },
      {
        id: 'pinia-store',
        label: 'Pinia Store',
        category: 'state',
        file: 'src/stores/auth.js',
        code: `import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const user  = ref(null);
  const token = ref(localStorage.getItem('token') || '');

  const isLoggedIn = computed(() => !!token.value);

  async function login(email, password) {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    token.value = data.token;
    user.value  = data.user;
    localStorage.setItem('token', data.token);
  }

  function logout() {
    token.value = '';
    user.value  = null;
    localStorage.removeItem('token');
  }

  return { user, token, isLoggedIn, login, logout };
});`,
      },
      {
        id: 'vue-composable',
        label: 'useFetch Composable',
        category: 'hooks',
        file: 'src/composables/useFetch.js',
        code: `import { ref, watchEffect } from 'vue';

export function useFetch(url) {
  const data    = ref(null);
  const loading = ref(true);
  const error   = ref(null);

  const refetch = async () => {
    loading.value = true;
    error.value   = null;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(url, {
        headers: token ? { Authorization: \`Bearer \${token}\` } : {},
      });
      data.value = await res.json();
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  };

  watchEffect(() => refetch());
  return { data, loading, error, refetch };
}`,
      },
      {
        id: 'vue-main',
        label: 'main.js Setup',
        category: 'config',
        file: 'src/main.js',
        code: `import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App    from './App.vue';
import router from './router';
import './style.css';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.mount('#app');`,
      },
      {
        id: 'vue-env',
        label: 'Env Config',
        category: 'config',
        file: '.env',
        code: `VITE_API_URL=http://localhost:5000`,
      }
    );
  }

  return tasks;
}

export interface ComponentSpec {
  name: string;
  type: 'page' | 'form' | 'list' | 'card' | 'navbar' | 'auth';
  fields?: string[];
  route?: string;
  apiEndpoint?: string;
  description: string;
}

export interface FrontendModel {
  appName: string;
  framework: FrontendFramework;
  uiLibrary: UILibrary;
  components: ComponentSpec[];
}

// ── Helpers ────────────────────────────────────────────────────────────────

/** Extract comma/and-separated field names near a keyword in the description */
function extractFieldsNear(text: string, keyword: string): string[] {
  // Match: "keyword with/for/: field1, field2 and field3"
  const re = new RegExp(
    keyword + '\\s+(?:with|for|including|:)?\\s*([\\w\\s,/&]+?)(?:\\.|,\\s*(?:and\\s+)?(?:a\\s+)?(?:page|form|list|table|section|component|button|modal)|$)',
    'i'
  );
  const m = text.match(re);
  if (!m || !m[1]) return [];
  return m[1]
    .split(/[,/&]+/)
    .map(s => (s.trim().split(/\s+/).pop() ?? '').toLowerCase())
    .filter(f => f.length > 1 && !/^(and|the|a|an|with|for|to|of|in|on|by|that|this|each|also|plus|more)$/i.test(f));
}

/** Pull ALL field-like words from a sentence: "name, price, description" */
function extractInlineFields(sentence: string): string[] {
  // Remove leading verbs/noise
  const cleaned = sentence.replace(/^.*?(?:with|including|fields?:|having|contains?|:)\s*/i, '');
  return cleaned
    .split(/[,;/&]+/)
    .map(s => (s.trim().split(/\s+/).pop() ?? '').toLowerCase())
    .filter(f => f && f.length > 1 && !/^(and|the|a|an|with|for|to|of|in|on|by|that|this|each|also|plus|more|page|form|list|table|button|modal|section|component)$/i.test(f));
}

/** Deduplicate components by name */
function dedup(components: ComponentSpec[]): ComponentSpec[] {
  const seen = new Set<string>();
  return components.filter(c => {
    if (seen.has(c.name)) return false;
    seen.add(c.name);
    return true;
  });
}

// Parse a plain-text description into component specs
export function parseDescription(description: string): ComponentSpec[] {
  const components: ComponentSpec[] = [];
  const d = description; // alias

  // ── 1. Navbar ──────────────────────────────────────────────────────────
  if (/navbar|nav\s*bar|header|navigation\s*bar|top\s*bar/i.test(d)) {
    components.push({
      name: 'Navbar',
      type: 'navbar',
      description: 'Top navigation bar with links',
    });
  }

  // ── 2. Auth page ───────────────────────────────────────────────────────
  if (/\b(login|log\s*in|sign\s*in|signin|auth|register|sign\s*up|signup|forgot\s*password|reset\s*password)\b/i.test(d)) {
    // Detect extra auth fields (username, phone, etc.)
    const extraFields = extractFieldsNear(d, 'register|signup|sign\\s*up');
    const fields = ['email', 'password', ...extraFields.filter(f => !['email','password'].includes(f))];
    if (/register|signup|sign\s*up/i.test(d)) fields.push('confirmPassword');
    components.push({
      name: 'AuthPage',
      type: 'auth',
      fields: [...new Set(fields)],
      route: '/login',
      apiEndpoint: '/api/auth/login',
      description: 'Login and registration page',
    });
  }

  // ── 3. Dashboard / Analytics / Overview ────────────────────────────────
  if (/\b(dashboard|overview|analytics|admin\s*panel|home\s*page|landing|stats?\s*page|metrics|summary\s*page)\b/i.test(d)) {
    // Extract stat card labels from description
    const statHints = d.match(/\b(user|order|product|revenue|sale|customer|visit|view|click|conversion|profit|earning|subscriber|ticket|task|project|employee|report)s?\b/gi) || [];
    const uniqueStats = [...new Set(statHints.map(s => s.toLowerCase().replace(/s$/, '')))].slice(0, 4);
    components.push({
      name: 'Dashboard',
      type: 'page',
      route: '/dashboard',
      apiEndpoint: '/api/stats',
      description: uniqueStats.length > 0
        ? `Dashboard with stats: ${uniqueStats.join(', ')}`
        : 'Main dashboard with stats cards and recent activity',
    });
  }

  // ── 4. Forms — detect by keyword "form" OR "add/create/edit/submit" patterns ──
  // Strategy: split by comma/semicolon/"and" to find form-like clauses
  const sentences = d.split(/[,;]|\band\b/i).map(s => s.trim()).filter(Boolean);

  sentences.forEach(sentence => {
    // Explicit "form" keyword
    const hasFormWord = /\bform\b/i.test(sentence);
    // Implicit form: "add X", "create X", "edit X", "submit X", "register X"
    const implicitForm = /\b(add|create|edit|update|submit|register|new|post|upload|contact|checkout|booking|subscribe|feedback|review|comment|search)\b/i.test(sentence);

    if (!hasFormWord && !implicitForm) return;

    // Extract entity name
    let entityMatch =
      sentence.match(/\b(?:add|create|edit|update|new)\s+(\w+)\s+form/i) ||
      sentence.match(/\b(\w+)\s+form/i) ||
      sentence.match(/\b(?:add|create|edit|update|new)\s+(\w+)/i) ||
      sentence.match(/\b(contact|checkout|booking|subscribe|feedback|review|comment|search)\b/i);

    const rawEntity = entityMatch ? entityMatch[1] : sentence.split(/\s+/)[0];
    const entity = rawEntity.toLowerCase().replace(/s$/, '');
    const compName = `${capitalize(entity)}Form`;

    // Skip if already added
    if (components.find(c => c.name === compName)) return;

    // Extract fields: look for "with field1, field2" pattern first, then inline
    let fields = extractFieldsNear(sentence, entity + '\\s+form|form');
    if (fields.length === 0) fields = extractInlineFields(sentence);

    // Smart field defaults per entity type
    if (fields.length === 0) {
      const defaults: Record<string, string[]> = {
        contact:    ['name', 'email', 'message'],
        login:      ['email', 'password'],
        register:   ['name', 'email', 'password'],
        product:    ['name', 'price', 'description', 'category'],
        user:       ['name', 'email', 'role'],
        order:      ['product', 'quantity', 'address'],
        booking:    ['name', 'date', 'time', 'service'],
        feedback:   ['name', 'email', 'rating', 'message'],
        review:     ['title', 'rating', 'comment'],
        comment:    ['name', 'email', 'comment'],
        search:     ['query'],
        checkout:   ['name', 'email', 'address', 'card'],
        subscribe:  ['email'],
        upload:     ['title', 'file', 'description'],
        post:       ['title', 'content', 'category'],
        task:       ['title', 'description', 'priority', 'dueDate'],
        employee:   ['name', 'email', 'department', 'salary'],
        student:    ['name', 'email', 'course', 'grade'],
        event:      ['title', 'date', 'location', 'description'],
        invoice:    ['client', 'amount', 'dueDate', 'description'],
        profile:    ['name', 'email', 'bio', 'avatar'],
      };
      fields = defaults[entity] || ['name', 'email', 'message'];
    }

    components.push({
      name: compName,
      type: 'form',
      fields,
      route: `/${entity}`,
      apiEndpoint: `/api/${entity}`,
      description: `Form for ${entity}`,
    });
  });

  // ── 5. Lists / Tables — detect by keyword OR "manage/show/display/view" patterns ──
  const listPatterns = [
    /\blist\s+of\s+(\w+)/gi,
    /\b(\w+)\s+list\b/gi,
    /\b(\w+)\s+table\b/gi,
    /\b(\w+)\s+grid\b/gi,
    /\bmanage\s+(\w+)/gi,
    /\bshow\s+(\w+)/gi,
    /\bdisplay\s+(\w+)/gi,
    /\bview\s+(?:all\s+)?(\w+)/gi,
    /\b(\w+)\s+management\b/gi,
    /\b(\w+)\s+(?:page|section)\s+with\s+(?:a\s+)?(?:list|table|grid)/gi,
  ];

  const SKIP_WORDS = new Set([
    'a','an','the','this','that','with','for','and','or','to','of','in','on','by',
    'all','any','some','each','every','my','your','our','their','its',
    'page','form','list','table','grid','section','component','button','modal','panel',
    'login','signin','signup','register','auth','navbar','header','navigation',
    'dashboard','overview','analytics','home','landing','stats','metrics',
    'add','create','edit','update','delete','remove','submit','search','filter',
    'show','display','view','manage','get','set','use','make','build','design',
  ]);

  const foundEntities = new Set<string>();

  listPatterns.forEach(re => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(d)) !== null) {
      const raw = (m[1] || '').toLowerCase().replace(/s$/, '');
      if (!raw || raw.length < 2 || SKIP_WORDS.has(raw)) continue;
      foundEntities.add(raw);
    }
  });

  foundEntities.forEach(entity => {
    const compName = `${capitalize(entity)}List`;
    if (components.find(c => c.name === compName)) return;
    components.push({
      name: compName,
      type: 'list',
      route: `/${entity}s`,
      apiEndpoint: `/api/${entity}s`,
      description: `List/table of ${entity}s`,
    });
  });

  // ── 6. Cards / Profile / Settings / other page types ───────────────────
  if (/\b(profile\s*page|my\s*profile|user\s*profile|account\s*page)\b/i.test(d)) {
    if (!components.find(c => c.name === 'ProfilePage')) {
      components.push({
        name: 'ProfilePage',
        type: 'page',
        route: '/profile',
        apiEndpoint: '/api/user/profile',
        description: 'User profile page',
      });
    }
  }

  if (/\b(settings?\s*page|preferences?|configuration\s*page)\b/i.test(d)) {
    if (!components.find(c => c.name === 'SettingsPage')) {
      components.push({
        name: 'SettingsPage',
        type: 'page',
        route: '/settings',
        apiEndpoint: '/api/settings',
        description: 'Settings / preferences page',
      });
    }
  }

  if (/\b(product\s*card|item\s*card|blog\s*card|post\s*card|card\s*component|cards?\s+(?:for|showing|with))\b/i.test(d)) {
    const cardEntity = d.match(/\b(\w+)\s+card/i)?.[1]?.toLowerCase() || 'item';
    const compName = `${capitalize(cardEntity)}Card`;
    if (!components.find(c => c.name === compName)) {
      components.push({
        name: compName,
        type: 'card',
        description: `${capitalize(cardEntity)} card component`,
      });
    }
  }

  // ── 7. Fallback — intelligently parse the whole description ────────────
  if (components.length === 0) {
    // Try to detect entity + type from free-form text
    const entityGuess = d.match(/\b(?:for\s+|about\s+|manage\s+|track\s+)?(\w+)\b/i)?.[1]?.toLowerCase() || 'app';
    const cleanEntity = SKIP_WORDS.has(entityGuess) ? 'app' : entityGuess.replace(/s$/, '');

    // Guess fields from the whole description
    const guessedFields = extractInlineFields(d);

    if (guessedFields.length >= 2) {
      // Looks like a form description
      components.push({
        name: `${capitalize(cleanEntity)}Form`,
        type: 'form',
        fields: guessedFields.slice(0, 6),
        route: `/${cleanEntity}`,
        apiEndpoint: `/api/${cleanEntity}`,
        description: d.slice(0, 80),
      });
    } else {
      // Generic page with description-aware content
      components.push({
        name: `${capitalize(cleanEntity)}Page`,
        type: 'page',
        route: `/${cleanEntity}`,
        apiEndpoint: `/api/${cleanEntity}`,
        description: d.slice(0, 80),
      });
    }
  }

  return dedup(components);
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// ── React + Tailwind generators ────────────────────────────────────────────

function genReactAuth(spec: ComponentSpec, lib: UILibrary): string {
  const fields = spec.fields || ['email', 'password'];
  const stateLines = fields.map(f => `  const [${f}, set${capitalize(f)}] = useState('');`).join('\n');
  const inputLines = fields.map(f => `
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">${f}</label>
          <input
            name="${f}"
            type="${f === 'password' ? 'password' : f === 'email' ? 'email' : 'text'}"
            value={${f}}
            onChange={e => set${capitalize(f)}(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter ${f}"
            required
          />
        </div>`).join('\n');

  return `import { useState } from 'react';

export default function AuthPage() {
${stateLines}
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('${spec.apiEndpoint || '/api/auth/login'}', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ${fields.join(', ')} }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      localStorage.setItem('token', data.token || '');
      window.location.href = '/';
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 rounded-2xl bg-white shadow-lg border border-gray-200">
        <h1 className="text-2xl font-bold text-center text-gray-900 mb-6">Sign In</h1>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
${inputLines}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}`;
}

function genReactForm(spec: ComponentSpec, lib: UILibrary): string {
  const fields = spec.fields || ['name', 'email'];
  const stateLines = fields.map(f => `  const [${f}, set${capitalize(f)}] = useState('');`).join('\n');
  const inputLines = fields.map(f => `
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1 capitalize">${f}</label>
          <input
            name="${f}"
            type="${f === 'password' ? 'password' : f === 'email' ? 'email' : 'text'}"
            value={${f}}
            onChange={e => set${capitalize(f)}(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter ${f}"
          />
        </div>`).join('\n');

  return `import { useState } from 'react';

export default function ${spec.name}() {
${stateLines}
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('${spec.apiEndpoint || '/api/submit'}', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ${fields.join(', ')} }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit');
      setSuccess(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="p-8 text-center">
        <div className="text-green-500 text-5xl mb-3">✓</div>
        <p className="text-lg font-semibold text-gray-900">Submitted successfully!</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-6">${spec.name.replace(/([A-Z])/g, ' $1').trim()}</h2>
      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-xl shadow border border-gray-200">
${inputLines}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </form>
    </div>
  );
}`;
}

function genReactList(spec: ComponentSpec): string {
  const entity = spec.name.replace('List', '');
  return `import { useState, useEffect } from 'react';

export default function ${spec.name}() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('${spec.apiEndpoint || '/api/items'}')
      .then(r => r.json())
      .then(data => setItems(Array.isArray(data) ? data : data.data || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await fetch(\`${spec.apiEndpoint || '/api/items'}/\${id}\`, { method: 'DELETE' });
    setItems(prev => prev.filter(item => item._id !== id && item.id !== id));
  };

  if (loading) return (
    <div className="flex items-center justify-center p-12">
      <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="p-6 text-red-600 bg-red-50 rounded-lg border border-red-200 m-6">Error: {error}</div>
  );

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">${entity} List</h2>
        <button className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
          + Add ${entity}
        </button>
      </div>
      {items.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white rounded-xl border border-gray-200">No ${entity.toLowerCase()}s found</div>
      ) : (
        <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {Object.keys(items[0] || {}).filter(k => k !== '__v').map(key => (
                  <th key={key} className="px-4 py-3 text-left font-semibold text-gray-700 capitalize">{key}</th>
                ))}
                <th className="px-4 py-3 text-right text-gray-700">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.map((item, idx) => (
                <tr key={item._id || item.id || idx} className="hover:bg-gray-50 transition-colors">
                  {Object.entries(item).filter(([k]) => k !== '__v').map(([k, v]) => (
                    <td key={k} className="px-4 py-3 text-gray-800 truncate max-w-[200px]">{String(v)}</td>
                  ))}
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => handleDelete(item._id || item.id)}
                      className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}`;
}

function genReactNavbar(spec: ComponentSpec): string {
  // Extract page names from description to build nav links
  const desc = spec.description || '';
  const linkHints = desc.match(/\b(home|dashboard|about|products?|services?|blog|contact|profile|settings?|orders?|users?|admin)\b/gi) || [];
  const links = [...new Set(linkHints.map(l => l.toLowerCase()))].slice(0, 5);
  const navLinks = links.length > 0 ? links : ['home', 'dashboard', 'about'];

  const linkItems = navLinks.map(l =>
    `          <a href="/${l === 'home' ? '' : l}" className="text-gray-600 hover:text-blue-600 transition-colors">${capitalize(l)}</a>`
  ).join('\n');

  const mobileLinks = navLinks.map(l =>
    `          <a href="/${l === 'home' ? '' : l}" className="py-2 text-gray-600 hover:text-blue-600">${capitalize(l)}</a>`
  ).join('\n');

  return `import { useState } from 'react';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <a href="/" className="text-lg font-bold text-blue-600">MyApp</a>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium">
${linkItems}
          <a href="/login" className="px-4 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors">
            Sign In
          </a>
        </div>

        <button
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle menu"
        >
          <div className="w-5 h-0.5 bg-gray-600 mb-1" />
          <div className="w-5 h-0.5 bg-gray-600 mb-1" />
          <div className="w-5 h-0.5 bg-gray-600" />
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-2 text-sm font-medium border-t border-gray-100 bg-white">
${mobileLinks}
          <a href="/login" className="py-2 text-blue-600 font-semibold">Sign In</a>
        </div>
      )}
    </nav>
  );
}`;
}

function genReactDashboard(spec: ComponentSpec): string {
  // Parse stat labels from description e.g. "stats: user, order, revenue"
  const descStats = (spec.description.match(/\b(user|order|product|revenue|sale|customer|visit|view|click|profit|earning|subscriber|ticket|task|project|employee|report)s?\b/gi) || []);
  const uniqueStats = [...new Set(descStats.map(s => s.toLowerCase().replace(/s$/, '')))].slice(0, 4);
  const statCards = uniqueStats.length > 0 ? uniqueStats : ['user', 'order', 'revenue'];

  const STAT_META: Record<string, { icon: string; color: string; prefix: string }> = {
    user:       { icon: '👥', color: 'bg-blue-500',   prefix: '' },
    order:      { icon: '📦', color: 'bg-orange-500', prefix: '' },
    revenue:    { icon: '💰', color: 'bg-green-500',  prefix: '$' },
    sale:       { icon: '🛒', color: 'bg-pink-500',   prefix: '' },
    customer:   { icon: '🤝', color: 'bg-teal-500',   prefix: '' },
    visit:      { icon: '👁️', color: 'bg-indigo-500', prefix: '' },
    view:       { icon: '📊', color: 'bg-cyan-500',   prefix: '' },
    click:      { icon: '🖱️', color: 'bg-yellow-500', prefix: '' },
    profit:     { icon: '📈', color: 'bg-emerald-500',prefix: '$' },
    earning:    { icon: '💵', color: 'bg-lime-500',   prefix: '$' },
    subscriber: { icon: '📧', color: 'bg-violet-500', prefix: '' },
    ticket:     { icon: '🎫', color: 'bg-rose-500',   prefix: '' },
    task:       { icon: '✅', color: 'bg-sky-500',    prefix: '' },
    project:    { icon: '🗂️', color: 'bg-amber-500',  prefix: '' },
    employee:   { icon: '👤', color: 'bg-slate-500',  prefix: '' },
    report:     { icon: '📋', color: 'bg-purple-500', prefix: '' },
  };

  const stateInit = statCards.map(s => `${s}s: 0`).join(', ');
  const cardsCode = statCards.map(s => {
    const meta = STAT_META[s] || { icon: '📊', color: 'bg-gray-500', prefix: '' };
    const label = `Total ${capitalize(s)}s`;
    const value = meta.prefix ? `\`${meta.prefix}\${stats.${s}s}\`` : `stats.${s}s`;
    return `    { label: '${label}', value: ${value}, color: '${meta.color}', icon: '${meta.icon}' }`;
  }).join(',\n');

  const apiEndpoint = spec.apiEndpoint || '/api/stats';

  return `import { useState, useEffect } from 'react';

export default function ${spec.name || 'Dashboard'}() {
  const [stats, setStats] = useState({ ${stateInit} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('${apiEndpoint}')
      .then(r => r.json())
      .then(data => setStats(prev => ({ ...prev, ...data })))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const cards = [
${cardsCode}
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">${spec.name || 'Dashboard'}</h1>
        <span className="text-sm text-gray-500">Welcome back!</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-${Math.min(statCards.length, 4)} gap-6 mb-8">
        {cards.map(card => (
          <div key={card.label} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <span className="text-2xl">{card.icon}</span>
              <span className={\`w-3 h-3 rounded-full \${card.color}\`} />
            </div>
            <p className="text-3xl font-bold text-gray-900">
              {loading ? '...' : card.value}
            </p>
            <p className="text-sm text-gray-500 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h2>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-600 shrink-0">
                {String.fromCharCode(64 + i)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">Activity item {i}</p>
                <p className="text-xs text-gray-400">{i * 10} minutes ago</p>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">Done</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}`;
}

function genReactCard(spec: ComponentSpec): string {
  const entity = spec.name.replace('Card', '');
  return `export default function ${spec.name}({ item = {} }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-sm">
          {item.icon || '${entity.charAt(0)}'}
        </div>
        <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">
          {item.status || 'Active'}
        </span>
      </div>
      <h3 className="font-semibold text-gray-900 mb-1 truncate">{item.name || item.title || '${entity} Name'}</h3>
      <p className="text-sm text-gray-500 line-clamp-2">{item.description || 'No description available.'}</p>
      {item.price !== undefined && (
        <p className="mt-3 text-lg font-bold text-blue-600">${'$'}{item.price}</p>
      )}
      <div className="mt-4 flex gap-2">
        <button className="flex-1 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors">
          View
        </button>
        <button className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-colors">
          Edit
        </button>
      </div>
    </div>
  );
}`;
}

function genReactPage(spec: ComponentSpec): string {
  const title = spec.name.replace(/([A-Z])/g, ' $1').trim();
  const apiEndpoint = spec.apiEndpoint || '/api/data';
  return `import { useState, useEffect } from 'react';

export default function ${spec.name}() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('${apiEndpoint}')
      .then(r => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">${title}</h1>
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <p className="text-gray-600">Content for ${title}</p>
          {data && (
            <pre className="mt-4 p-4 bg-gray-50 rounded-lg text-xs text-gray-700 overflow-auto">
              {JSON.stringify(data, null, 2)}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}`;
}

// ── Next.js wrappers ───────────────────────────────────────────────────────

function wrapNextJs(code: string, spec: ComponentSpec): string {
  // Convert React component to Next.js page with 'use client' and next/link
  return `'use client';\n\n` + code.replace(
    /import { useState/,
    `import { useState`
  ).replace(
    /href="([^"]+)"/g,
    (_, href) => `href="${href}"`
  );
}

// ── Vue generator ──────────────────────────────────────────────────────────

function genVueForm(spec: ComponentSpec): string {
  const fields = spec.fields || ['name', 'email'];
  const dataFields = fields.map(f => `      ${f}: '',`).join('\n');
  const inputLines = fields.map(f => `
      <div>
        <label class="block text-sm font-medium mb-1 capitalize">${f}</label>
        <input
          name="${f}"
          v-model="${f}"
          type="${f === 'password' ? 'password' : f === 'email' ? 'email' : 'text'}"
          class="w-full px-3 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Enter ${f}"
        />
      </div>`).join('\n');

  return `<template>
  <div class="max-w-lg mx-auto p-6">
    <h2 class="text-xl font-bold mb-6">${spec.name.replace(/([A-Z])/g, ' $1').trim()}</h2>
    <form @submit.prevent="handleSubmit" class="space-y-4 bg-white p-6 rounded-xl shadow">
${inputLines}
      <button
        type="submit"
        :disabled="loading"
        class="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold disabled:opacity-50"
      >
        {{ loading ? 'Submitting...' : 'Submit' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue';

${fields.map(f => `const ${f} = ref('');`).join('\n')}
const loading = ref(false);

const handleSubmit = async () => {
  loading.value = true;
  try {
    const res = await fetch('${spec.apiEndpoint || '/api/submit'}', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ${fields.map(f => `${f}: ${f}.value`).join(', ')} }),
    });
    if (!res.ok) throw new Error('Failed');
    alert('Submitted!');
  } catch (err) {
    console.error(err);
  } finally {
    loading.value = false;
  }
};
</script>`;
}

function genVueList(spec: ComponentSpec): string {
  const entity = spec.name.replace('List', '');
  return `<template>
  <div class="max-w-4xl mx-auto p-6">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold">${entity} List</h2>
      <button class="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
        + Add ${entity}
      </button>
    </div>
    <div v-if="loading" class="flex justify-center py-12">
      <div class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
    <div v-else-if="error" class="p-4 bg-red-50 text-red-600 rounded-lg">{{ error }}</div>
    <div v-else class="bg-white rounded-xl shadow border border-gray-200 overflow-hidden">
      <table class="w-full text-sm">
        <thead class="bg-gray-50 border-b border-gray-200">
          <tr>
            <th v-for="key in columns" :key="key" class="px-4 py-3 text-left font-semibold text-gray-700 capitalize">{{ key }}</th>
            <th class="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-100">
          <tr v-for="item in items" :key="item._id || item.id" class="hover:bg-gray-50">
            <td v-for="key in columns" :key="key" class="px-4 py-3 text-gray-800">{{ item[key] }}</td>
            <td class="px-4 py-3 text-right">
              <button @click="handleDelete(item._id || item.id)" class="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1 rounded hover:bg-red-50">
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const items = ref([]);
const loading = ref(true);
const error = ref(null);
const columns = computed(() => items.value.length > 0 ? Object.keys(items.value[0]).filter(k => k !== '__v') : []);

onMounted(async () => {
  try {
    const res = await fetch('${spec.apiEndpoint || '/api/items'}');
    const data = await res.json();
    items.value = Array.isArray(data) ? data : data.data || [];
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
});

const handleDelete = async (id) => {
  await fetch(\`${spec.apiEndpoint || '/api/items'}/\${id}\`, { method: 'DELETE' });
  items.value = items.value.filter(i => i._id !== id && i.id !== id);
};
</script>`;
}

function genVueNavbar(spec: ComponentSpec): string {
  return `<template>
  <nav class="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
    <div class="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
      <a href="/" class="text-lg font-bold text-blue-600">MyApp</a>
      <div class="hidden md:flex items-center gap-6 text-sm font-medium">
        <a href="/" class="text-gray-600 hover:text-blue-600">Home</a>
        <a href="/dashboard" class="text-gray-600 hover:text-blue-600">Dashboard</a>
        <a href="/login" class="px-4 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Sign In</a>
      </div>
      <button @click="menuOpen = !menuOpen" class="md:hidden p-2 rounded-lg hover:bg-gray-100">
        <span class="block w-5 h-0.5 bg-gray-600 mb-1" />
        <span class="block w-5 h-0.5 bg-gray-600 mb-1" />
        <span class="block w-5 h-0.5 bg-gray-600" />
      </button>
    </div>
    <div v-if="menuOpen" class="md:hidden px-4 pb-4 flex flex-col gap-2 text-sm border-t border-gray-100">
      <a href="/" class="py-2 text-gray-600">Home</a>
      <a href="/dashboard" class="py-2 text-gray-600">Dashboard</a>
      <a href="/login" class="py-2 text-blue-600 font-semibold">Sign In</a>
    </div>
  </nav>
</template>

<script setup>
import { ref } from 'vue';
const menuOpen = ref(false);
</script>`;
}

function genVuePage(spec: ComponentSpec): string {
  const title = spec.name.replace(/([A-Z])/g, ' $1').trim();
  return `<template>
  <div class="max-w-4xl mx-auto p-6">
    <h1 class="text-2xl font-bold text-gray-900 mb-6">${title}</h1>
    <div v-if="loading" class="flex justify-center py-16">
      <div class="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <p class="text-gray-600">Content for ${title}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
const loading = ref(true);
const data = ref(null);

onMounted(async () => {
  try {
    const res = await fetch('${spec.apiEndpoint || '/api/data'}');
    data.value = await res.json();
  } catch {}
  finally { loading.value = false; }
});
</script>`;
}

// ── Main generator ─────────────────────────────────────────────────────────

export function generateFrontendCode(
  spec: ComponentSpec,
  framework: FrontendFramework,
  uiLibrary: UILibrary
): string {
  let code = '';

  if (framework === 'vue') {
    if (spec.type === 'form' || spec.type === 'auth') return genVueForm(spec);
    if (spec.type === 'list') return genVueList(spec);
    if (spec.type === 'navbar') return genVueNavbar(spec);
    return genVuePage(spec);
  }

  switch (spec.type) {
    case 'auth':   code = genReactAuth(spec, uiLibrary); break;
    case 'form':   code = genReactForm(spec, uiLibrary); break;
    case 'list':   code = genReactList(spec); break;
    case 'navbar': code = genReactNavbar(spec); break;
    case 'card':   code = genReactCard(spec); break;
    case 'page':   code = spec.name === 'Dashboard' ? genReactDashboard(spec) : genReactPage(spec); break;
    default:       code = genReactDashboard(spec); break;
  }

  if (framework === 'nextjs') code = wrapNextJs(code, spec);
  return code;
}

export function generateAllComponents(model: FrontendModel): Record<string, string> {
  const result: Record<string, string> = {};
  model.components.forEach(spec => {
    result[spec.name] = generateFrontendCode(spec, model.framework, model.uiLibrary);
  });
  return result;
}
