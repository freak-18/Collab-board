import type { BoardElement } from '@/store/useBoardStore';

export interface BoardSummary {
  title: string;
  description: string;       // human-readable summary
  frontendPrompt: string;    // ready-to-paste into Frontend Builder
}

const TYPE_LABELS: Record<string, string> = {
  sticky: 'idea',
  rectangle: 'component',
  circle: 'step',
  diamond: 'decision',
  text: 'label',
  'class-diagram': 'class/model',
  'interface-box': 'interface',
  'database-icon': 'database',
  'server-icon': 'server',
  arrow: 'connection',
};

export function summarizeBoard(elements: BoardElement[], boardName: string): BoardSummary {
  const named = elements.filter(el => el.content?.trim() && el.type !== 'arrow');
  const arrows = elements.filter(el => el.type === 'arrow');

  if (named.length === 0) {
    return {
      title: boardName,
      description: 'The board is empty. Add shapes and labels to generate a summary.',
      frontendPrompt: '',
    };
  }

  // Group elements by type
  const byType: Record<string, BoardElement[]> = {};
  for (const el of named) {
    const key = el.type;
    if (!byType[key]) byType[key] = [];
    byType[key].push(el);
  }

  // Sort elements top-to-bottom, left-to-right to infer flow order
  const sorted = [...named].sort((a, b) => a.y !== b.y ? a.y - b.y : a.x - b.x);

  // Detect pages/screens — rectangles and stickies with page-like names
  const pageKeywords = /page|screen|view|dashboard|login|signup|register|home|profile|list|detail|form|auth/i;
  const pages = sorted.filter(el =>
    (el.type === 'rectangle' || el.type === 'sticky' || el.type === 'interface-box') &&
    pageKeywords.test(el.content)
  );

  // Detect data models — class-diagram, database-icon, or rectangles with model-like names
  const modelKeywords = /user|product|order|post|comment|item|record|model|schema|table|entity/i;
  const models = sorted.filter(el =>
    el.type === 'class-diagram' || el.type === 'database-icon' ||
    (el.type === 'rectangle' && modelKeywords.test(el.content))
  );

  // Detect API/server nodes
  const apiKeywords = /api|endpoint|route|server|backend|request|response|auth|login|fetch/i;
  const apis = sorted.filter(el =>
    el.type === 'server-icon' ||
    (el.content && apiKeywords.test(el.content))
  );

  // Detect decisions/flows
  const decisions = sorted.filter(el => el.type === 'diamond');

  // Detect ideas/features — stickies
  const ideas = sorted.filter(el => el.type === 'sticky');

  // ── Build human-readable description ──────────────────────
  const lines: string[] = [];
  lines.push(`## ${boardName}`);
  lines.push('');

  if (pages.length > 0) {
    lines.push(`**Pages / Screens (${pages.length}):**`);
    pages.forEach(p => lines.push(`  • ${p.content.trim()}`));
    lines.push('');
  }

  if (models.length > 0) {
    lines.push(`**Data Models (${models.length}):**`);
    models.forEach(m => lines.push(`  • ${m.content.trim()}`));
    lines.push('');
  }

  if (apis.length > 0) {
    lines.push(`**API / Backend (${apis.length}):**`);
    apis.forEach(a => lines.push(`  • ${a.content.trim()}`));
    lines.push('');
  }

  if (decisions.length > 0) {
    lines.push(`**Decision Points (${decisions.length}):**`);
    decisions.forEach(d => lines.push(`  • ${d.content.trim()}`));
    lines.push('');
  }

  if (ideas.length > 0) {
    lines.push(`**Ideas / Notes (${ideas.length}):**`);
    ideas.forEach(i => lines.push(`  • ${i.content.trim()}`));
    lines.push('');
  }

  if (arrows.length > 0) {
    lines.push(`**Flow connections:** ${arrows.length} arrows connecting elements`);
    lines.push('');
  }

  // Overall flow — top-to-bottom reading of all named elements
  lines.push('**Overall flow:**');
  lines.push(sorted.map(el => el.content.trim()).filter(Boolean).join(' → '));

  const description = lines.join('\n');

  // ── Build Frontend Builder prompt ─────────────────────────
  const promptParts: string[] = [];

  if (pages.length > 0) {
    promptParts.push(pages.map(p => p.content.trim()).join(', '));
  }

  if (models.length > 0) {
    const modelNames = models.map(m => m.content.trim()).join(', ');
    promptParts.push(`with data for ${modelNames}`);
  }

  if (ideas.length > 0) {
    const ideaTexts = ideas.map(i => i.content.trim()).filter(Boolean);
    if (ideaTexts.length > 0) promptParts.push(ideaTexts.join(', '));
  }

  if (decisions.length > 0) {
    promptParts.push(decisions.map(d => d.content.trim()).join(', '));
  }

  // Fallback — use all element content in flow order
  if (promptParts.length === 0) {
    promptParts.push(sorted.map(el => el.content.trim()).filter(Boolean).join(', '));
  }

  const frontendPrompt = promptParts.join(', ');

  return {
    title: boardName,
    description,
    frontendPrompt,
  };
}
