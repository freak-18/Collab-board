const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface GeneratedFile {
  path: string;
  code: string;
}

export interface GroqComponent {
  name: string;
  type: 'auth' | 'form' | 'list' | 'page' | 'navbar' | 'card';
  route: string;
  apiEndpoint: string;
  fields: string[];
  description: string;
}

export async function groqParseComponents(prompt: string): Promise<GroqComponent[]> {
  try {
    const res = await fetch(`${API}/api/claude/parse-components`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.components) ? data.components : [];
  } catch {
    return [];
  }
}

export function parseFileBlocks(raw: string): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  // Strategy 1: ===FILE: path=== ... ===END===
  const re1 = /={3}FILE:\s*([^\n=][^\n]*?)\s*={3}\s*\n([\s\S]*?)={3}END={3}/g;
  let m: RegExpExecArray | null;
  re1.lastIndex = 0;
  while ((m = re1.exec(raw)) !== null) {
    const path = m[1].trim();
    const code = m[2].replace(/^```[\w]*\r?\n?/gm, '').replace(/^```\s*$/gm, '').trim();
    if (path && code && path.includes('.')) files.push({ path, code });
  }
  if (files.length > 0) {
    console.log(`[parser] Strategy 1 found ${files.length} files:`, files.map(f => f.path));
    return files;
  }

  // Strategy 2: // ===== src/File.jsx ===== comment headers
  const re2 = /\/\/\s*={3,}\s*(src\/[\w./\-]+\.(?:jsx|tsx|js|ts|vue))\s*={3,}\s*\n([\s\S]*?)(?=\/\/\s*={3,}|$)/g;
  re2.lastIndex = 0;
  while ((m = re2.exec(raw)) !== null) {
    const code = m[2].replace(/^```[\w]*\r?\n?/gm, '').replace(/^```\s*$/gm, '').trim();
    if (code) files.push({ path: m[1].trim(), code });
  }
  if (files.length > 0) {
    console.log(`[parser] Strategy 2 found ${files.length} files`);
    return files;
  }

  // Strategy 3: ```jsx\n// filename.jsx\n...```
  const re3 = /```(?:jsx?|tsx?|javascript|typescript)?\n\/\/\s*([\w./\-]+\.(?:jsx|tsx|js|ts|vue))\n([\s\S]*?)```/g;
  re3.lastIndex = 0;
  while ((m = re3.exec(raw)) !== null) {
    const code = m[2].trim();
    if (code) files.push({ path: m[1].trim().startsWith('src/') ? m[1].trim() : `src/${m[1].trim()}`, code });
  }
  if (files.length > 0) {
    console.log(`[parser] Strategy 3 found ${files.length} files`);
    return files;
  }

  // Strategy 4: **filename.jsx** or ### filename.jsx followed by code block
  const re4 = /(?:\*\*|###?\s*)([\w./\-]+\.(?:jsx|tsx|js|ts|vue))(?:\*\*)?\s*\n```[\w]*\n([\s\S]*?)```/g;
  re4.lastIndex = 0;
  while ((m = re4.exec(raw)) !== null) {
    const code = m[2].trim();
    if (code) files.push({ path: m[1].trim().startsWith('src/') ? m[1].trim() : `src/${m[1].trim()}`, code });
  }
  if (files.length > 0) {
    console.log(`[parser] Strategy 4 found ${files.length} files`);
    return files;
  }

  // Strategy 5: multiple ```jsx ... ``` blocks
  const re5 = /```(?:jsx?|tsx?|javascript|typescript)\n([\s\S]*?)```/g;
  re5.lastIndex = 0;
  const blocks: string[] = [];
  while ((m = re5.exec(raw)) !== null) {
    const code = m[1].trim();
    if (code && code.includes('export default')) blocks.push(code);
  }
  if (blocks.length > 0) {
    blocks.forEach((code, i) => {
      const nameMatch = code.match(/export default function (\w+)/);
      const name = nameMatch ? nameMatch[1] : `Component${i + 1}`;
      const path = name === 'App' ? 'src/App.jsx' : `src/pages/${name}.jsx`;
      files.push({ path, code });
    });
    console.log(`[parser] Strategy 5 found ${files.length} files`);
    return files;
  }

  // Strategy 6: entire raw text is one component
  if (raw.includes('export default') && raw.includes('import ')) {
    const nameMatch = raw.match(/export default function (\w+)/);
    const name = nameMatch ? nameMatch[1] : 'App';
    console.log(`[parser] Strategy 6 — treating entire response as ${name}.jsx`);
    return [{ path: name === 'App' ? 'src/App.jsx' : `src/pages/${name}.jsx`, code: raw.trim() }];
  }

  console.warn('[parser] All strategies failed. Raw (first 500 chars):\n', raw.slice(0, 500));
  return [];
}

export async function streamClaudeGenerate(
  prompt: string,
  framework: string,
  uiLibrary: string,
  components: GroqComponent[],
  onChunk: (text: string) => void,
  onError: (msg: string) => void
): Promise<GeneratedFile[]> {
  const res = await fetch(`${API}/api/claude/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, framework, uiLibrary, components }),
  });

  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({ error: 'Network error' }));
    onError(err.error || 'Failed to connect to server');
    return [];
  }

  return streamAndParse(res, onChunk, onError);
}

export async function streamClaudePatch(
  instruction: string,
  files: GeneratedFile[],
  framework: string,
  uiLibrary: string,
  onChunk: (text: string) => void,
  onError: (msg: string) => void
): Promise<GeneratedFile[]> {
  // Only send the most relevant files to save tokens (max 6 files)
  const relevant = files
    .filter(f => f.path.startsWith('src/'))
    .slice(0, 6);

  const res = await fetch(`${API}/api/claude/patch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ instruction, files: relevant, framework, uiLibrary }),
  });

  if (!res.ok || !res.body) {
    const err = await res.json().catch(() => ({ error: 'Network error' }));
    onError(err.error || 'Patch failed');
    return [];
  }

  return streamAndParse(res, onChunk, onError);
}

async function streamAndParse(
  res: Response,
  onChunk: (text: string) => void,
  onError: (msg: string) => void
): Promise<GeneratedFile[]> {
  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let fullText = '';
  let gotFullTextFromServer = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const raw = decoder.decode(value, { stream: true });
    const lines = raw.split('\n').filter(l => l.startsWith('data: '));
    for (const line of lines) {
      try {
        const json = JSON.parse(line.slice(6));
        if (json.error) { onError(json.error); return []; }
        if (json.done && json.fullText) {
          fullText = json.fullText;
          gotFullTextFromServer = true;
        } else if (json.text) {
          if (!gotFullTextFromServer) fullText += json.text;
          onChunk(json.text);
        }
      } catch { /* partial chunk */ }
    }
  }

  console.log(`[claudeGenerator] Total chars: ${fullText.length}`);
  const files = parseFileBlocks(fullText);
  console.log(`[claudeGenerator] Parsed ${files.length} files:`, files.map(f => f.path));
  return files;
}
