import { useRef, useState, useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useBoardStore } from '@/store/useBoardStore';
import { useAutoSaveBoard } from '@/hooks/useSavedBoards';
import MuralToolbar from './MuralToolbar';
import MuralElement from './MuralElement';
import BoardSummaryPanel from './BoardSummaryPanel';
import { summarizeBoard, type BoardSummary } from '@/lib/summarizeBoard';
import type { OnlineUser, RemoteCursor } from '@/hooks/useRealtimeBoard';
import { Button } from '@/components/ui/button';
import {
  MousePointer2, Hand, StickyNote, Square, Circle, Diamond, Type,
  Minus, Database, Server, FileText,
} from 'lucide-react';

const SIDEBAR_TOOLS: { id: Tool; icon: any; label: string; shortcut?: string }[] = [
  { id: 'select',        icon: MousePointer2, label: 'Select',    shortcut: 'V' },
  { id: 'hand',          icon: Hand,          label: 'Pan',       shortcut: 'H' },
  { id: 'sticky',        icon: StickyNote,    label: 'Sticky',    shortcut: 'S' },
  { id: 'rectangle',     icon: Square,        label: 'Rectangle', shortcut: 'R' },
  { id: 'circle',        icon: Circle,        label: 'Circle',    shortcut: 'C' },
  { id: 'diamond',       icon: Diamond,       label: 'Diamond',   shortcut: 'D' },
  { id: 'text',          icon: Type,          label: 'Text',      shortcut: 'T' },
  { id: 'class-diagram', icon: FileText,      label: 'Class'  },
  { id: 'interface-box', icon: FileText,      label: 'Interface' },
  { id: 'database-icon', icon: Database,      label: 'Database'  },
  { id: 'server-icon',   icon: Server,        label: 'Server'    },
  { id: 'arrow',         icon: Minus,         label: 'Arrow',     shortcut: 'L' },
];

function ColorSwatch({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <button
      title="Fill color"
      onClick={() => {
        const input = document.createElement('input');
        input.type = 'color';
        input.value = value;
        input.oninput = (e) => onChange((e.target as HTMLInputElement).value);
        input.click();
      }}
      className="w-6 h-6 rounded border-2 border-border hover:scale-110 transition-transform mx-auto block"
      style={{ backgroundColor: value }}
    />
  );
}

export type Tool =
  | 'select' | 'hand'
  | 'sticky' | 'rectangle' | 'circle' | 'diamond' | 'text'
  | 'class-diagram' | 'interface-box' | 'database-icon' | 'server-icon'
  | 'arrow';

const ELEMENT_SIZES: Record<string, { width: number; height: number }> = {
  sticky: { width: 160, height: 160 },
  text: { width: 180, height: 50 },
  rectangle: { width: 160, height: 100 },
  circle: { width: 120, height: 120 },
  diamond: { width: 140, height: 100 },
  'class-diagram': { width: 200, height: 160 },
  'interface-box': { width: 200, height: 140 },
  'database-icon': { width: 100, height: 110 },
  'server-icon': { width: 100, height: 110 },
};

export default function MuralCanvas({
  broadcast = () => {},
  onlineUsers = [],
  isReadOnly = false,
  isOwner = false,
  mySocketId = '',
  kickUser,
  sendCursor,
  remoteCursors = {},
}: {
  broadcast?: (type: string, data: any) => void;
  onlineUsers?: OnlineUser[];
  isReadOnly?: boolean;
  isOwner?: boolean;
  mySocketId?: string;
  kickUser?: (socketId: string) => void;
  sendCursor?: (x: number, y: number) => void;
  remoteCursors?: Record<string, RemoteCursor>;
}) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchParams] = useSearchParams();
  const boardId = searchParams.get('id') || 'default';
  const { saveStatus } = useAutoSaveBoard(boardId);

  const boardState = useBoardStore((s) => s.history.present);
  const selectedIds = useBoardStore((s) => s.selectedIds);
  const addElement = useBoardStore((s) => s.addElement);
  const updateElement = useBoardStore((s) => s.updateElement);
  const deleteElement = useBoardStore((s) => s.deleteElement);
  const voteElement = useBoardStore((s) => s.voteElement);
  const setSelectedIds = useBoardStore((s) => s.setSelectedIds);
  const undo = useBoardStore((s) => s.undo);
  const redo = useBoardStore((s) => s.redo);
  const alignElements = useBoardStore((s) => s.alignElements);
  const createGroup = useBoardStore((s) => s.createGroup);
  const ungroup = useBoardStore((s) => s.ungroup);
  const clearBoard = useBoardStore((s) => s.clearBoard);
  const renameBoard = useBoardStore((s) => s.renameBoard);
  const setZoom = useBoardStore((s) => s.setZoom);
  const setZoomAndPan = useBoardStore((s) => s.setZoomAndPan);
  const toggleVoting = useBoardStore((s) => s.toggleVoting);
  const copy = useBoardStore((s) => s.copy);
  const paste = useBoardStore((s) => s.paste);
  const canUndo = useBoardStore((s) => s.history.past.length > 0);
  const canRedo = useBoardStore((s) => s.history.future.length > 0);

  const [tool, setTool] = useState<Tool>('select');
  const [selectedColor, setSelectedColor] = useState('#60a5fa');
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [selectionBox, setSelectionBox] = useState<{ startX: number; startY: number; x: number; y: number; w: number; h: number } | null>(null);
  // Arrow drawing state
  const [arrowStart, setArrowStart] = useState<{ x: number; y: number } | null>(null);
  const [arrowPreview, setArrowPreview] = useState<{ x: number; y: number } | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState<BoardSummary | null>(null);
  const broadcastRef = useRef(broadcast);
  broadcastRef.current = broadcast;
  const cursorThrottleRef = useRef(0);
  const dragThrottleRef = useRef(0);

  const selectedEl = selectedIds.length === 1
    ? boardState.elements.find(el => el.id === selectedIds[0])
    : undefined;

  // Always reads live state — no stale closure
  const screenToCanvas = useCallback((sx: number, sy: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    const { zoom, pan } = useBoardStore.getState().history.present;
    return {
      x: (sx - rect.left - pan.x) / zoom,
      y: (sy - rect.top - pan.y) / zoom,
    };
  }, []);

  // Check if click target is the canvas background (not an element)
  const isBackground = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    return target.dataset.canvas === 'bg';
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const tag = target.tagName;
      // Never intercept when user is typing in any editable element
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (target.isContentEditable) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') { e.preventDefault(); copy(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') { e.preventDefault(); paste(); return; }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') { e.preventDefault(); useBoardStore.getState().selectAll(); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') {
        const { selectedIds: sIds } = useBoardStore.getState();
        if (sIds.length > 0) { sIds.forEach(id => deleteElement(id)); setSelectedIds([]); }
        return;
      }
      const map: Record<string, Tool> = { v: 'select', h: 'hand', s: 'sticky', r: 'rectangle', c: 'circle', d: 'diamond', t: 'text', l: 'arrow' };
      if (map[e.key.toLowerCase()]) setTool(map[e.key.toLowerCase()]);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, copy, paste, deleteElement, setSelectedIds]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (isReadOnly) return;
    // Middle mouse or hand tool → pan
    if (e.button === 1 || tool === 'hand') {
      e.preventDefault();
      setIsPanning(true);
      const { pan } = useBoardStore.getState().history.present;
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }
    if (e.button !== 0) return;

    const onBg = isBackground(e);

    if (tool === 'select') {
      if (onBg) {
        setSelectedIds([]);
        const pos = screenToCanvas(e.clientX, e.clientY);
        setSelectionBox({ startX: pos.x, startY: pos.y, x: pos.x, y: pos.y, w: 0, h: 0 });
      }
      return;
    }

    if (tool === 'arrow') {
      const pos = screenToCanvas(e.clientX, e.clientY);
      setArrowStart(pos);
      setArrowPreview(pos);
      return;
    }

    // Shape tools — place on background OR on any canvas area
    if (!onBg) return;

    const pos = screenToCanvas(e.clientX, e.clientY);
    const size = ELEMENT_SIZES[tool] || { width: 150, height: 100 };
    const { elements } = useBoardStore.getState().history.present;
    const newEl = {
      type: tool as any,
      x: pos.x - size.width / 2,
      y: pos.y - size.height / 2,
      ...size,
      content: tool === 'text' ? 'Text' : tool === 'sticky' ? 'Note' : '',
      color: selectedColor,
      zIndex: elements.length + 1,
      fontSize: 14, fontFamily: 'Inter',
      fontWeight: 'normal' as const,
      fontStyle: 'normal' as const,
      textAlign: 'center' as const,
      textColor: '#1a1a2e',
    };
    addElement(newEl);
    // Broadcast with the actual ID assigned by the store
    const addedEl = useBoardStore.getState().history.present.elements.at(-1);
    if (addedEl) broadcast('add', { element: addedEl });
    setTool('select');
  }, [tool, screenToCanvas, addElement, selectedColor, setSelectedIds, isBackground, broadcast]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = Date.now();
    // Throttle cursor broadcast ~30fps
    if (sendCursor && now - cursorThrottleRef.current > 33) {
      cursorThrottleRef.current = now;
      const pos = screenToCanvas(e.clientX, e.clientY);
      sendCursor(pos.x, pos.y);
    }
    if (isPanning) {
      const { setPan } = useBoardStore.getState();
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }
    if (arrowStart) {
      setArrowPreview(screenToCanvas(e.clientX, e.clientY));
      return;
    }
    if (draggingId) {
      const pos = screenToCanvas(e.clientX, e.clientY);
      const { elements } = useBoardStore.getState().history.present;
      const { selectedIds: sIds } = useBoardStore.getState();
      const draggedEl = elements.find(el => el.id === draggingId);
      if (!draggedEl) return;
      const newX = pos.x - dragOffset.x;
      const newY = pos.y - dragOffset.y;
      const dx = newX - draggedEl.x;
      const dy = newY - draggedEl.y;
      if (sIds.includes(draggingId)) {
        sIds.forEach(id => {
          const el = elements.find(el => el.id === id);
          if (el) {
            updateElement(id, { x: el.x + dx, y: el.y + dy });
          }
        });
        // Broadcast all dragged elements — throttled to ~20fps
        if (now - dragThrottleRef.current > 50) {
          dragThrottleRef.current = now;
          const freshEls = useBoardStore.getState().history.present.elements;
          sIds.forEach(id => {
            const el = freshEls.find(el => el.id === id);
            if (el) broadcastRef.current('update', { id, updates: { x: el.x, y: el.y } });
          });
        }
      } else {
        updateElement(draggingId, { x: newX, y: newY });
        // Broadcast single element drag — throttled to ~20fps
        if (now - dragThrottleRef.current > 50) {
          dragThrottleRef.current = now;
          broadcastRef.current('update', { id: draggingId, updates: { x: newX, y: newY } });
        }
      }
      return;
    }
    if (selectionBox) {
      const pos = screenToCanvas(e.clientX, e.clientY);
      setSelectionBox(sb => sb ? {
        ...sb,
        x: Math.min(sb.startX, pos.x),
        y: Math.min(sb.startY, pos.y),
        w: Math.abs(pos.x - sb.startX),
        h: Math.abs(pos.y - sb.startY),
      } : null);
    }
  }, [isPanning, panStart, arrowStart, draggingId, dragOffset, screenToCanvas, updateElement, selectionBox, sendCursor]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    const wasDragging = draggingId;
    setIsPanning(false);
    setDraggingId(null);

    // Broadcast final positions after drag ends
    if (wasDragging) {
      const { elements, } = useBoardStore.getState().history.present;
      const { selectedIds: sIds } = useBoardStore.getState();
      const ids = sIds.includes(wasDragging) ? sIds : [wasDragging];
      ids.forEach(id => {
        const el = elements.find(el => el.id === id);
        if (el) broadcastRef.current('update', { id, updates: { x: el.x, y: el.y } });
      });
    }

    if (arrowStart && arrowPreview) {
      const dx = arrowPreview.x - arrowStart.x;
      const dy = arrowPreview.y - arrowStart.y;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
        const { elements } = useBoardStore.getState().history.present;
        addElement({
          type: 'arrow' as any,
          x: Math.min(arrowStart.x, arrowPreview.x),
          y: Math.min(arrowStart.y, arrowPreview.y),
          width: Math.abs(dx),
          height: Math.abs(dy),
          content: '',
          color: selectedColor,
          zIndex: elements.length + 1,
          fontSize: 14, fontFamily: 'Inter',
          fontWeight: 'normal', fontStyle: 'normal',
          textAlign: 'center', textColor: '#ffffff',
          // Store start/end for rendering
          ...(({ x1: arrowStart.x, y1: arrowStart.y, x2: arrowPreview.x, y2: arrowPreview.y }) as any),
        });
      }
      setArrowStart(null);
      setArrowPreview(null);
      setTool('select');
      return;
    }

    if (selectionBox && (selectionBox.w > 4 || selectionBox.h > 4)) {
      const { elements } = useBoardStore.getState().history.present;
      const selected = elements.filter(el =>
        el.x + el.width > selectionBox.x && el.x < selectionBox.x + selectionBox.w &&
        el.y + el.height > selectionBox.y && el.y < selectionBox.y + selectionBox.h
      );
      if (selected.length > 0) setSelectedIds(selected.map(el => el.id));
    }
    setSelectionBox(null);
  }, [draggingId, arrowStart, arrowPreview, selectionBox, addElement, selectedColor, setSelectedIds]);

  const handleElementMouseDown = useCallback((e: React.MouseEvent, el: any) => {
    e.stopPropagation();
    if (tool !== 'select') return;
    const { selectedIds: sIds } = useBoardStore.getState();
    if (e.shiftKey) {
      setSelectedIds(sIds.includes(el.id) ? sIds.filter(id => id !== el.id) : [...sIds, el.id]);
    } else if (!sIds.includes(el.id)) {
      setSelectedIds([el.id]);
    }
    setDraggingId(el.id);
    const pos = screenToCanvas(e.clientX, e.clientY);
    setDragOffset({ x: pos.x - el.x, y: pos.y - el.y });
  }, [tool, screenToCanvas, setSelectedIds]);

  // Native non-passive wheel listener — React's onWheel is passive and cannot preventDefault
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const rect = el.getBoundingClientRect();
      const { zoom, pan } = useBoardStore.getState().history.present;
      // Clamp delta to avoid trackpad firing huge values; gentle 5% per tick
      const delta = Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 50);
      const factor = 1 - delta * 0.005;
      const newZoom = Math.min(3, Math.max(0.2, zoom * factor));
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      setZoomAndPan(newZoom, {
        x: mx - (mx - pan.x) * (newZoom / zoom),
        y: my - (my - pan.y) * (newZoom / zoom),
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [setZoomAndPan]);

  const handleFormatChange = useCallback((updates: Record<string, any>) => {
    useBoardStore.getState().selectedIds.forEach(id => updateElement(id, updates));
  }, [updateElement]);

  const cursor = tool === 'hand' || isPanning ? (isPanning ? 'grabbing' : 'grab')
    : tool === 'select' ? 'default' : 'crosshair';

  return (
    <div className="flex flex-col h-full min-h-0">
      <MuralToolbar
        tool={tool} setTool={setTool}
        zoom={boardState.zoom} setZoom={setZoom}
        selectedColor={selectedColor} setSelectedColor={setSelectedColor}
        votingEnabled={boardState.votingEnabled} setVotingEnabled={toggleVoting}
        onUndo={undo} onRedo={redo} onClearAll={clearBoard}
        onAlign={(type) => alignElements(type as any)}
        onGroup={() => createGroup(selectedIds)}
        onUngroup={() => { const g = boardState.groups.find(g => g.elementIds.some(id => selectedIds.includes(id))); if (g) ungroup(g.id); }}
        canUndo={canUndo} canRedo={canRedo}
        hasSelection={selectedIds.length > 0}
        boardName={boardState.name} boardId={boardState.id}
        onRename={renameBoard} saveStatus={saveStatus}
        selectedFontSize={selectedEl?.fontSize ?? 14}
        selectedFontFamily={selectedEl?.fontFamily ?? 'Inter'}
        selectedFontWeight={selectedEl?.fontWeight ?? 'normal'}
        selectedFontStyle={selectedEl?.fontStyle ?? 'normal'}
        selectedTextAlign={selectedEl?.textAlign ?? 'center'}
        selectedTextColor={selectedEl?.textColor ?? '#ffffff'}
        onFormatChange={handleFormatChange}
        onlineUsers={onlineUsers}
        isOwner={isOwner}
        mySocketId={mySocketId}
        kickUser={kickUser}
        onSummarize={() => {
          const s = summarizeBoard(boardState.elements, boardState.name);
          setSummary(s);
          setShowSummary(true);
        }}
      />
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" />
      <div
        ref={canvasRef}
        className="flex-1 min-h-0 overflow-hidden relative select-none"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ background: 'hsl(228 12% 6%)', cursor, touchAction: 'none', userSelect: 'none' }}
      >
        {/* Vertical tool sidebar — absolute so it doesn't shift canvas rect */}
        <div className="absolute left-2 top-2 z-40 flex flex-col gap-0.5 bg-card/90 backdrop-blur-sm border border-border rounded-xl p-1 shadow-lg">
          {SIDEBAR_TOOLS.map((t, i) => (
            <span key={t.id}>
              {(i === 2 || i === 7 || i === 11) && <div className="h-px bg-border mx-1 my-0.5" />}
              <Button
                variant={tool === t.id ? 'default' : 'ghost'}
                size="sm"
                className="h-7 w-7 p-0"
                title={t.shortcut ? `${t.label} (${t.shortcut})` : t.label}
                onClick={() => setTool(t.id)}
              >
                <t.icon className="w-3.5 h-3.5" />
              </Button>
            </span>
          ))}
          <div className="h-px bg-border mx-1 my-0.5" />
          <ColorSwatch value={selectedColor} onChange={setSelectedColor} />
        </div>
        {/* Transform wrapper — pan + zoom */}
        <div style={{ transform: `translate(${boardState.pan.x}px, ${boardState.pan.y}px) scale(${boardState.zoom})`, transformOrigin: '0 0', position: 'absolute', inset: 0 }}>
          {/* Background grid */}
          <svg data-canvas="bg" className="absolute w-[10000px] h-[10000px] pointer-events-auto" style={{ left: -5000, top: -5000 }}>
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="1" fill="hsl(228 10% 18%)" />
              </pattern>
            </defs>
            <rect data-canvas="bg" width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {boardState.elements.map((el) => (
            <MuralElement
              key={el.id} element={el}
              selected={selectedIds.includes(el.id)}
              votingEnabled={boardState.votingEnabled}
              onMouseDown={(e) => handleElementMouseDown(e, el)}
              onUpdate={(updates) => { updateElement(el.id, updates); broadcast('update', { id: el.id, updates }); }}
              onDelete={() => { deleteElement(el.id); broadcast('delete', { id: el.id }); }}
              onVote={() => voteElement(el.id)}
            />
          ))}

          {/* Selection box — inside transform so it aligns with elements */}
          {selectionBox && selectionBox.w > 2 && selectionBox.h > 2 && (
            <div className="absolute border border-primary/70 bg-primary/10 pointer-events-none rounded"
              style={{ left: selectionBox.x, top: selectionBox.y, width: selectionBox.w, height: selectionBox.h }} />
          )}

          {/* Arrow preview — inside transform */}
          {arrowStart && arrowPreview && (
            <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
              <defs>
                <marker id="arrow-preview" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L8,3 z" fill={selectedColor} />
                </marker>
              </defs>
              <line x1={arrowStart.x} y1={arrowStart.y} x2={arrowPreview.x} y2={arrowPreview.y}
                stroke={selectedColor} strokeWidth="2" strokeDasharray="6,3" markerEnd="url(#arrow-preview)" />
            </svg>
          )}
        </div>

        {/* Remote cursors — OUTSIDE transform div, converted canvas→screen coords */}
        {Object.values(remoteCursors).map(rc => {
          const screenX = rc.x * boardState.zoom + boardState.pan.x;
          const screenY = rc.y * boardState.zoom + boardState.pan.y;
          return (
            <div key={rc.socketId} className="absolute pointer-events-none"
              style={{ left: screenX, top: screenY, zIndex: 9999, transform: 'translate(-2px, -2px)' }}>
              <svg width="18" height="22" viewBox="0 0 18 22"
                style={{ filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.6))' }}>
                <path d="M2 2L14 8L9 10L6 18L2 2Z" fill={rc.avatarColor} stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              <div className="absolute whitespace-nowrap text-[10px] font-semibold text-white px-1.5 py-0.5 rounded-md"
                style={{ left: 14, top: 2, backgroundColor: rc.avatarColor, boxShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>
                {rc.username}
              </div>
            </div>
          );
        })}

        {/* Read-only banner */}
        {isReadOnly && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-medium flex items-center gap-2 pointer-events-none">
            <span>👁️</span> View only — you cannot edit this board
          </div>
        )}

        {/* Summary panel */}
        {showSummary && summary && (
          <BoardSummaryPanel summary={summary} onClose={() => setShowSummary(false)} />
        )}
      </div>
    </div>
  );
}
