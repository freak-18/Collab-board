export interface ParsedEndpoint {
  method: string;
  path: string;
  fields: string[];
}

export interface ParsedForm {
  name: string;
  fields: { name: string; type: string }[];
  endpoint: ParsedEndpoint | null;
}

export interface ParseResult {
  forms: ParsedForm[];
  endpoints: ParsedEndpoint[];
  allFields: { name: string; type: string }[];
}

// Extract all fetch/axios calls from a code block, each with correct method
function extractFetches(code: string): ParsedEndpoint[] {
  const results: ParsedEndpoint[] = [];
  const seen = new Set<string>();

  const add = (method: string, rawPath: string) => {
    // Normalise: `${API}/api/auth/login` or API+'/api/auth/login' -> /api/auth/login
    let path = rawPath
      .replace(/^[^/]*(\/?api\/)/, '/api/')
      .replace(/\$\{[^}]+\}/g, ':id')
      .split('?')[0]
      .trim();
    if (!path.startsWith('/api/')) return;
    if (/\.(png|jpg|svg|css|woff|ttf)/.test(path)) return;
    const key = `${method}:${path}`;
    if (seen.has(key)) return;
    seen.add(key);
    results.push({ method, path, fields: [] });
  };

  let m: RegExpExecArray | null;

  // fetch('/api/...', { method: 'POST' }) — plain string
  const fetchStrRe = /\bfetch\s*\(\s*['"]([^'"\n]+)['"]\s*(,[\s\S]{0,400}?)?\)/g;
  while ((m = fetchStrRe.exec(code)) !== null) {
    const optBlock = m[2] || '';
    const mm = optBlock.match(/method\s*:\s*['"`](\w+)['"`]/i);
    add(mm ? mm[1].toUpperCase() : 'GET', m[1]);
  }

  // fetch(`${API}/api/...`, { method: 'POST' }) — template literal
  const fetchTplRe = /\bfetch\s*\(\s*`([^`\n]+)`\s*(,[\s\S]{0,400}?)?\)/g;
  while ((m = fetchTplRe.exec(code)) !== null) {
    const optBlock = m[2] || '';
    const mm = optBlock.match(/method\s*:\s*['"`](\w+)['"`]/i);
    add(mm ? mm[1].toUpperCase() : 'GET', m[1]);
  }

  // API + '/api/...' string concatenation
  const concatRe = /(?:API|BASE_URL|baseURL|apiUrl)\s*\+\s*['"](\/[^'"\n]+)['"]/g;
  while ((m = concatRe.exec(code)) !== null) {
    const ctx = code.slice(Math.max(0, m.index - 400), m.index + 50);
    const mm  = ctx.match(/method\s*:\s*['"`](\w+)['"`]/i) ||
                ctx.match(/\baxios\.(get|post|put|delete|patch)\b/i);
    add(mm ? mm[1].toUpperCase() : 'GET', m[1]);
  }

  // axios.method('/api/...') — string literal
  const axiosStrRe = /\baxios\.(get|post|put|delete|patch)\s*\(\s*['"]([^'"\n]+)['"]/g;
  while ((m = axiosStrRe.exec(code)) !== null) add(m[1].toUpperCase(), m[2]);

  // axios.method(`${API}/api/...`) — template literal
  const axiosTplRe = /\baxios\.(get|post|put|delete|patch)\s*\(\s*`([^`\n]+)`/g;
  while ((m = axiosTplRe.exec(code)) !== null) add(m[1].toUpperCase(), m[2]);

  return results;
}

// Extract input fields from a JSX/HTML block
function extractFields(block: string): { name: string; type: string }[] {
  const fieldsMap = new Map<string, string>();
  // Match entire <input .../> tag, then extract name and type from it
  const tagRe = /<input\b([^>]*?)\/?>/gi;
  const nameRe = /\bname=["']([^"']+)["']/i;
  const typeRe = /\btype=["']([^"']+)["']/i;
  const re3 = /<textarea\b[^>]*\bname=["']([^"']+)["'][^>]*>/gi;
  let m: RegExpExecArray | null;
  while ((m = tagRe.exec(block)) !== null) {
    const attrs = m[1];
    const nameMatch = nameRe.exec(attrs);
    if (!nameMatch) continue;
    const typeMatch = typeRe.exec(attrs);
    fieldsMap.set(nameMatch[1], typeMatch ? typeMatch[1] : 'text');
  }
  while ((m = re3.exec(block)) !== null) fieldsMap.set(m[1], 'text');
  return Array.from(fieldsMap.entries()).map(([name, type]) => ({ name, type }));
}

// Split a function body out of code starting at a given index using brace counting
function extractFunctionBody(code: string, startIdx: number): string {
  let depth = 0;
  let started = false;
  for (let i = startIdx; i < code.length; i++) {
    if (code[i] === '{') { depth++; started = true; }
    else if (code[i] === '}') { depth--; }
    if (started && depth === 0) return code.slice(startIdx, i + 1);
  }
  return code.slice(startIdx);
}

// Parse a single file's code
function parseFile(code: string): { forms: ParsedForm[]; endpoints: ParsedEndpoint[]; allFields: { name: string; type: string }[] } {
  const forms: ParsedForm[] = [];
  const allFieldsMap = new Map<string, string>();

  // Find all top-level function declarations (handles export default function, export function, function, const X = ...)
  const funcRe = /(?:export\s+default\s+function|export\s+function|function)\s+(\w+)\s*\(/g;
  const arrowRe = /(?:export\s+default\s+)?(?:const|let)\s+(\w+)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/g;

  const functionBodies: { name: string; body: string }[] = [];

  let m: RegExpExecArray | null;
  while ((m = funcRe.exec(code)) !== null) {
    const name = m[1];
    // Find the opening brace
    const braceIdx = code.indexOf('{', m.index + m[0].length);
    if (braceIdx === -1) continue;
    const body = extractFunctionBody(code, braceIdx);
    functionBodies.push({ name, body });
  }
  while ((m = arrowRe.exec(code)) !== null) {
    const name = m[1];
    const braceIdx = code.indexOf('{', m.index + m[0].length);
    if (braceIdx === -1) continue;
    const body = extractFunctionBody(code, braceIdx);
    functionBodies.push({ name, body });
  }

  // For each function body, check if it contains a <form> — if so it's a form component
  for (const { name, body } of functionBodies) {
    if (!/<form[\s\S]*?<\/form>/i.test(body)) continue;

    const fields = extractFields(body);
    fields.forEach(f => allFieldsMap.set(f.name, f.type));

    const fetches = extractFetches(body);
    // Pick the first POST/PUT fetch as the form's submit endpoint, fallback to first fetch
    const submitFetch = fetches.find(f => f.method === 'POST' || f.method === 'PUT') || fetches[0] || null;

    const formEndpoint: ParsedEndpoint | null = submitFetch
      ? { method: submitFetch.method, path: submitFetch.path, fields: fields.map(f => f.name) }
      : null;

    forms.push({ name, fields, endpoint: formEndpoint });
  }

  // Collect ALL fetches from the entire file for endpoints
  const allFetches = extractFetches(code);

  // Assign fields to endpoints that match a form's endpoint path
  const endpoints = allFetches.map(ep => {
    const matchingForm = forms.find(f => f.endpoint?.path === ep.path);
    return { ...ep, fields: matchingForm ? matchingForm.fields.map(f => f.name) : ep.fields };
  });

  // Deduplicate endpoints by method+path
  const seen = new Set<string>();
  const uniqueEndpoints = endpoints.filter(ep => {
    const key = `${ep.method}:${ep.path}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  const allFields = Array.from(allFieldsMap.entries()).map(([name, type]) => ({ name, type }));
  return { forms, endpoints: uniqueEndpoints, allFields };
}

export function parseFrontendCode(code: string): ParseResult {
  // Split multi-file "All Files" output.
  // Handles: // ===== src/pages/Login.jsx =====
  // Also handles: // ─── src/pages/Login.jsx ───
  const splitRe = /\/\/\s*[=─—–\-]{2,}\s*[\w./\-]+\.(?:jsx|tsx|js|ts|vue)\s*[=─—–\-]{2,}/g;
  const parts   = code.split(splitRe);
  const sections = parts.length > 1 ? parts : [code];

  const allForms: ParsedForm[]     = [];
  const allEndpoints: ParsedEndpoint[] = [];
  const allFieldsMap = new Map<string, string>();

  for (const section of sections) {
    if (!section.trim()) continue;
    const { forms, endpoints, allFields } = parseFile(section);
    allForms.push(...forms);
    allEndpoints.push(...endpoints);
    allFields.forEach(f => allFieldsMap.set(f.name, f.type));
  }

  // Dedup endpoints
  const seen = new Set<string>();
  const uniqueEndpoints = allEndpoints.filter(ep => {
    const key = `${ep.method}:${ep.path}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Last-resort: scan whole code for /api/ paths if nothing found
  if (uniqueEndpoints.length === 0) {
    const re = /[`'"]((?:\/api\/|\$\{[^}]+\}\/api\/)[\w/:\-]+)[`'"]/g;
    let m: RegExpExecArray | null;
    const tSeen = new Set<string>();
    while ((m = re.exec(code)) !== null) {
      const raw  = m[1].replace(/^[^/]*(\/?api\/)/, '/api/').replace(/\$\{[^}]+\}/g, ':id');
      if (!raw.startsWith('/api/') || tSeen.has(raw)) continue;
      tSeen.add(raw);
      const ctx = code.slice(Math.max(0, m.index - 300), m.index + 100);
      const mm  = ctx.match(/method\s*:\s*['"`](\w+)['"`]/i) ||
                  ctx.match(/\baxios\.(get|post|put|delete|patch)\b/i);
      uniqueEndpoints.push({ method: mm ? mm[1].toUpperCase() : 'GET', path: raw, fields: [] });
    }
  }

  return {
    forms: allForms,
    endpoints: uniqueEndpoints,
    allFields: Array.from(allFieldsMap.entries()).map(([name, type]) => ({ name, type })),
  };
}
