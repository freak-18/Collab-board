import { ParseResult } from './parser';
import type { Node, Edge } from '@xyflow/react';

let idCounter = 0;
const nextId = () => `node_${++idCounter}`;

function deriveModelName(path: string): string {
  const parts = path.split('/').filter(Boolean);
  const meaningful = parts.filter(p => p !== 'api' && !p.startsWith(':') && !p.startsWith('{'));
  if (meaningful.length === 0) return 'Resource';
  const raw = meaningful[meaningful.length - 1];
  const singular = raw.endsWith('s') && raw.length > 3 ? raw.slice(0, -1) : raw;
  return singular.charAt(0).toUpperCase() + singular.slice(1);
}

function inferModelFields(modelName: string, existingFields: { name: string; type: string }[]): { name: string; type: string }[] {
  if (existingFields.length > 0) return existingFields;
  const n = modelName.toLowerCase();
  const defaults: Record<string, { name: string; type: string }[]> = {
    user:    [{ name: 'name', type: 'String' }, { name: 'email', type: 'String' }, { name: 'password', type: 'String' }],
    auth:    [{ name: 'email', type: 'String' }, { name: 'password', type: 'String' }],
    login:   [{ name: 'email', type: 'String' }, { name: 'password', type: 'String' }],
    register:[{ name: 'name', type: 'String' }, { name: 'email', type: 'String' }, { name: 'password', type: 'String' }],
    product: [{ name: 'name', type: 'String' }, { name: 'price', type: 'Number' }, { name: 'description', type: 'String' }, { name: 'stock', type: 'Number' }],
    order:   [{ name: 'customer', type: 'String' }, { name: 'product', type: 'String' }, { name: 'amount', type: 'Number' }, { name: 'status', type: 'String' }],
    stat:    [{ name: 'users', type: 'Number' }, { name: 'orders', type: 'Number' }, { name: 'revenue', type: 'Number' }],
    post:    [{ name: 'title', type: 'String' }, { name: 'content', type: 'String' }, { name: 'author', type: 'String' }],
    task:    [{ name: 'title', type: 'String' }, { name: 'status', type: 'String' }, { name: 'dueDate', type: 'Date' }],
  };
  return defaults[n] || [{ name: 'name', type: 'String' }, { name: 'createdAt', type: 'Date' }];
}

function inferValidationRules(fields: string[], method: string): string[] {
  if (fields.length === 0) {
    return method === 'GET' || method === 'DELETE'
      ? ['Bearer token (Authorization header)']
      : ['No body required'];
  }
  return fields.map(f => {
    if (f === 'email')       return 'email — valid email format, required';
    if (f === 'password')    return 'password — min 6 chars, required';
    if (f === 'name')        return 'name — string, required';
    if (f === 'price')       return 'price — positive number, required';
    if (f === 'stock')       return 'stock — non-negative integer';
    if (f === 'description') return 'description — string, optional';
    if (f === 'category')    return 'category — string, optional';
    return `${f} — required`;
  });
}

function inferResponse(method: string, modelName: string): { status: number; description: string } {
  switch (method) {
    case 'POST':   return { status: 201, description: `{ success: true, data: ${modelName} }` };
    case 'DELETE': return { status: 200, description: `{ success: true }` };
    case 'PUT':    return { status: 200, description: `{ success: true, data: ${modelName} }` };
    default:       return { status: 200, description: `{ success: true, data: [${modelName}] }` };
  }
}

export function generateFlowFromParse(result: ParseResult): { nodes: Node[]; edges: Edge[] } {
  idCounter = 0;
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const { forms, endpoints } = result;

  // Fallback endpoints if parser found nothing
  const eps = endpoints.length > 0 ? endpoints : [
    { method: 'POST',   path: '/api/auth/login',    fields: ['email', 'password'] },
    { method: 'POST',   path: '/api/auth/register', fields: ['name', 'email', 'password'] },
    { method: 'GET',    path: '/api/users',          fields: [] },
    { method: 'DELETE', path: '/api/users/:id',      fields: [] },
  ];

  const modelNodeMap = new Map<string, string>();
  const COL_X  = [40, 270, 510, 760];
  const ROW_GAP = 210;

  eps.forEach((ep, idx) => {
    const baseY       = idx * ROW_GAP;
    const matchForm   = forms.find(f => f.endpoint?.path === ep.path);
    const modelName   = deriveModelName(ep.path);
    const rawFields   = ep.fields.length > 0
      ? ep.fields
      : (matchForm?.fields.map(f => f.name) ?? []);

    // ── Route Node ──────────────────────────────────────────────────────
    const routeId = nextId();
    nodes.push({
      id: routeId, type: 'routeNode',
      position: { x: COL_X[0], y: baseY },
      data: { method: ep.method, path: ep.path },
    });

    // ── Validation Node ─────────────────────────────────────────────────
    const validId = nextId();
    const rules   = inferValidationRules(rawFields, ep.method);
    nodes.push({
      id: validId, type: 'validationNode',
      position: { x: COL_X[1], y: baseY },
      data: { fields: rawFields, rules },
    });
    edges.push({
      id: `e-${routeId}-${validId}`,
      source: routeId, target: validId,
      animated: true, style: { stroke: '#7c3aed', strokeWidth: 2 },
    });

    // ── Model Node (reuse if same model) ────────────────────────────────
    let modelId = modelNodeMap.get(modelName);
    if (!modelId) {
      modelId = nextId();
      const rawModelFields = matchForm
        ? matchForm.fields
        : rawFields.map(f => ({
            name: f,
            type: ['price','stock','amount','count','quantity'].includes(f) ? 'Number' : 'String',
          }));
      const modelFields = inferModelFields(modelName, rawModelFields);
      nodes.push({
        id: modelId, type: 'modelNode',
        position: { x: COL_X[2], y: baseY },
        data: { name: modelName, fields: modelFields },
      });
      modelNodeMap.set(modelName, modelId);
    }
    edges.push({
      id: `e-${validId}-${modelId}-${idx}`,
      source: validId, target: modelId,
      animated: true, style: { stroke: '#059669', strokeWidth: 2 },
    });

    // ── Response Node ───────────────────────────────────────────────────
    const resId  = nextId();
    const resp   = inferResponse(ep.method, modelName);
    nodes.push({
      id: resId, type: 'responseNode',
      position: { x: COL_X[3], y: baseY },
      data: { status: resp.status, description: resp.description },
    });
    edges.push({
      id: `e-${modelId}-${resId}-${idx}`,
      source: modelId, target: resId,
      animated: true, style: { stroke: '#0891b2', strokeWidth: 2 },
    });
  });

  return { nodes, edges };
}
