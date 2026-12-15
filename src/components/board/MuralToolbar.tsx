import {
  MousePointer2, Hand, StickyNote, Square, Circle, Diamond, Type,
  Minus, Undo2, Redo2, Trash2, ZoomIn, ZoomOut,
  FileText, Database, Server, Pencil, Check,
  CheckCircle2, Loader2, Bold, Italic, AlignLeft, AlignCenter, AlignRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import ShareDialog from './ShareDialog';
import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import type { Tool } from './MuralCanvas';
import type { OnlineUser } from '@/hooks/useRealtimeBoard';

const COLORS = [
  '#60a5fa', '#34d399', '#fbbf24', '#f87171', '#a78bfa', '#fb923c',
  '#38bdf8', '#4ade80', '#facc15', '#f472b6', '#ffffff', '#94a3b8',
  '#1e40af', '#065f46', '#92400e', '#000000',
];

const FONT_SIZES = [10, 12, 14, 16, 18, 20, 24, 28, 32, 40];
const FONTS = ['Inter', 'serif', 'monospace', 'cursive'];

interface Props {
  tool: Tool;
  setTool: (t: Tool) => void;
  zoom: number;
  setZoom: (z: number) => void;
  selectedColor: string;
  setSelectedColor: (c: string) => void;
  votingEnabled: boolean;
  setVotingEnabled: (v: boolean) => void;
  onUndo: () => void;
  onRedo: () => void;
  onClearAll: () => void;
  onSummarize: () => void;
  onAlign: (type: 'left' | 'center' | 'right' | 'distribute') => void;
  onGroup: () => void;
  onUngroup: () => void;
  canUndo: boolean;
  canRedo: boolean;
  hasSelection: boolean;
  boardName?: string;
  boardId?: string;
  onRename?: (name: string) => void;
  saveStatus?: 'idle' | 'saving' | 'saved';
  onlineUsers?: OnlineUser[];
  isOwner?: boolean;
  mySocketId?: string;
  kickUser?: (socketId: string) => void;
  selectedFontSize?: number;
  selectedFontFamily?: string;
  selectedFontWeight?: 'normal' | 'bold';
  selectedFontStyle?: 'normal' | 'italic';
  selectedTextAlign?: 'left' | 'center' | 'right';
  selectedTextColor?: string;
  onFormatChange?: (updates: Record<string, any>) => void;
}

function ColorPicker({ value, onChange, label }: {
  value: string; onChange: (c: string) => void; label?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const openPicker = useCallback(() => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    setPos({ top: rect.bottom + 6, left: rect.left });
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (
        dropRef.current && !dropRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const dropdown = open ? createPortal(
    <div ref={dropRef} style={{ position: 'fixed', top: pos.top, left: pos.left, zIndex: 99999 }}
      className="p-2 rounded-xl border border-border bg-card shadow-2xl">
      <div className="grid grid-cols-8 gap-1" style={{ width: 176 }}>
        {COLORS.map(c => (
          <button key={c} onMouseDown={e => e.preventDefault()}
            onClick={() => { onChange(c); setOpen(false); }}
            className={`w-5 h-5 rounded border-2 transition-transform hover:scale-110 ${value === c ? 'border-white scale-110' : 'border-transparent'}`}
            style={{ backgroundColor: c }} />
        ))}
      </div>
      <input type="color" value={value} onChange={e => onChange(e.target.value)}
        className="mt-1.5 h-6 w-full rounded cursor-pointer border border-border" />
    </div>, document.body
  ) : null;

  return (
    <div className="flex items-center gap-1">
      {label && <span className="text-[10px] text-muted-foreground select-none">{label}</span>}
      <button ref={btnRef} title={label ?? 'Color'}
        onClick={() => open ? setOpen(false) : openPicker()}
        className="w-6 h-6 rounded border-2 border-border hover:scale-110 transition-transform flex-shrink-0"
        style={{ backgroundColor: value }} />
      {dropdown}
    </div>
  );
}

const TOOLS: { id: Tool; icon: any; label: string; shortcut?: string }[] = [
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

export default function MuralToolbar(props: Props) {
  const {
    tool, setTool, zoom, setZoom, selectedColor, setSelectedColor,
    onUndo, onRedo, onClearAll, onSummarize, canUndo, canRedo,
    boardName = 'Untitled Board', boardId = 'default',
    onRename, saveStatus = 'idle', hasSelection,
    selectedFontSize = 14, selectedFontFamily = 'Inter',
    selectedFontWeight = 'normal', selectedFontStyle = 'normal',
    selectedTextAlign = 'left', selectedTextColor = '#ffffff',
    onFormatChange, onlineUsers = [], isOwner = false, mySocketId = '', kickUser,
  } = props;

  const [editing, setEditing] = useState(false);
  const [nameVal, setNameVal] = useState(boardName);

  const commitRename = () => {
    setEditing(false);
    if (nameVal.trim() && nameVal !== boardName) onRename?.(nameVal.trim());
  };

  return (
    <>
      {/* ── Top bar — single fixed-height row, never wraps ── */}
      <div className="flex items-center gap-1 px-2 py-1 border-b border-border bg-card/95 backdrop-blur-sm shrink-0 min-w-0 overflow-x-auto">

        {/* Board name */}
        {editing ? (
          <div className="flex items-center gap-1 shrink-0">
            <input autoFocus value={nameVal}
              onChange={e => setNameVal(e.target.value)}
              onBlur={commitRename}
              onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setEditing(false); }}
              className="h-6 text-xs px-2 rounded border border-primary bg-background text-foreground outline-none w-24" />
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0" onClick={commitRename}>
              <Check className="w-3 h-3 text-green-500" />
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-0.5 shrink-0">
            <span className="text-xs font-medium text-foreground max-w-[80px] truncate">{boardName}</span>
            <Button variant="ghost" size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => { setNameVal(boardName); setEditing(true); }}>
              <Pencil className="w-3 h-3 text-muted-foreground" />
            </Button>
          </div>
        )}

        <Separator orientation="vertical" className="h-4 shrink-0" />

        {/* Share */}
        <div className="shrink-0">
          <ShareDialog boardName={boardName} boardId={boardId} onlineUsers={onlineUsers}
            isOwner={isOwner} mySocketId={mySocketId} kickUser={kickUser} />
        </div>

        {/* Save status */}
        <div className="flex items-center gap-1 text-xs shrink-0 min-w-[52px]">
          {saveStatus === 'saving' && <><Loader2 className="w-3 h-3 animate-spin text-muted-foreground" /><span className="text-muted-foreground text-[10px]">Saving…</span></>}
          {saveStatus === 'saved'  && <><CheckCircle2 className="w-3 h-3 text-emerald-500" /><span className="text-emerald-500 text-[10px]">Saved</span></>}
          {saveStatus === 'idle'   && <span className="text-muted-foreground/40 text-[10px]">Auto-save</span>}
        </div>

        <Separator orientation="vertical" className="h-4 shrink-0" />

        {/* Undo / Redo */}
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={onUndo} disabled={!canUndo}><Undo2 className="w-3.5 h-3.5" /></Button>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={onRedo} disabled={!canRedo}><Redo2 className="w-3.5 h-3.5" /></Button>

        <Separator orientation="vertical" className="h-4 shrink-0" />

        {/* Zoom */}
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={() => setZoom(Math.min(3, zoom * 1.2))}><ZoomIn className="w-3.5 h-3.5" /></Button>
        <span className="text-xs text-muted-foreground font-mono w-9 text-center shrink-0">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 shrink-0" onClick={() => setZoom(Math.max(0.2, zoom * 0.8))}><ZoomOut className="w-3.5 h-3.5" /></Button>
        <Button variant="ghost" size="sm" className="h-7 text-xs px-1.5 shrink-0" onClick={() => setZoom(1)}>1:1</Button>

        <Separator orientation="vertical" className="h-4 shrink-0" />

        {/* Clear */}
        <Button variant="ghost" size="sm" className="h-7 text-xs px-1.5 text-destructive hover:text-destructive shrink-0" onClick={onClearAll}>
          <Trash2 className="w-3 h-3 mr-1" />Clear
        </Button>

        <Separator orientation="vertical" className="h-4 shrink-0" />

        {/* Summarize */}
        <Button variant="outline" size="sm"
          className="h-7 text-xs px-2 gap-1 border-violet-500/40 text-violet-400 hover:bg-violet-500/10 shrink-0"
          onClick={onSummarize}>
          <Sparkles className="w-3 h-3" />
          <span className="hidden sm:inline">Summarize</span>
        </Button>

        {/* Text formatting — only when selection active */}
        {hasSelection && onFormatChange && (
          <>
            <Separator orientation="vertical" className="h-4 shrink-0" />
            <select value={selectedFontFamily} onChange={e => onFormatChange({ fontFamily: e.target.value })}
              className="h-6 text-xs rounded border border-border bg-background text-foreground px-1 outline-none shrink-0 max-w-[70px]">
              {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <select value={selectedFontSize} onChange={e => onFormatChange({ fontSize: Number(e.target.value) })}
              className="h-6 text-xs rounded border border-border bg-background text-foreground px-1 outline-none w-12 shrink-0">
              {FONT_SIZES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <Button variant={selectedFontWeight === 'bold' ? 'default' : 'ghost'} size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => onFormatChange({ fontWeight: selectedFontWeight === 'bold' ? 'normal' : 'bold' })}>
              <Bold className="w-3 h-3" />
            </Button>
            <Button variant={selectedFontStyle === 'italic' ? 'default' : 'ghost'} size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => onFormatChange({ fontStyle: selectedFontStyle === 'italic' ? 'normal' : 'italic' })}>
              <Italic className="w-3 h-3" />
            </Button>
            <Button variant={selectedTextAlign === 'left' ? 'default' : 'ghost'} size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => onFormatChange({ textAlign: 'left' })}><AlignLeft className="w-3 h-3" /></Button>
            <Button variant={selectedTextAlign === 'center' ? 'default' : 'ghost'} size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => onFormatChange({ textAlign: 'center' })}><AlignCenter className="w-3 h-3" /></Button>
            <Button variant={selectedTextAlign === 'right' ? 'default' : 'ghost'} size="sm" className="h-6 w-6 p-0 shrink-0"
              onClick={() => onFormatChange({ textAlign: 'right' })}><AlignRight className="w-3 h-3" /></Button>
            <ColorPicker value={selectedTextColor} onChange={c => onFormatChange({ textColor: c })} label="Text" />
          </>
        )}
      </div>

      {/* ── Left sidebar — vertical tool strip ── */}
      {/* Rendered as absolute overlay so it doesn't affect canvas rect */}
    </>
  );
}
