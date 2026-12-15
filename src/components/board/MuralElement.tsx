import { useState, useRef, useCallback } from 'react';
import { Trash2, Database, Server } from 'lucide-react';
import type { BoardElement } from '@/store/useBoardStore';

interface Props {
  element: BoardElement & { x1?: number; y1?: number; x2?: number; y2?: number };
  selected: boolean;
  votingEnabled: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onUpdate: (updates: Partial<BoardElement>) => void;
  onDelete: () => void;
  onVote: () => void;
}

// Defined OUTSIDE — stable component reference, never remounted on parent re-render
interface EditAreaProps {
  editing: boolean;
  content: string;
  textStyle: React.CSSProperties;
  onUpdate: (updates: Partial<BoardElement>) => void;
  onBlur: () => void;
  inputRef: React.RefObject<HTMLTextAreaElement>;
}
function EditArea({ editing, content, textStyle, onUpdate, onBlur, inputRef }: EditAreaProps) {
  if (editing) {
    return (
      <textarea
        ref={inputRef}
        value={content}
        onChange={e => onUpdate({ content: e.target.value })}
        onBlur={onBlur}
        onMouseDown={e => e.stopPropagation()}
        onKeyDown={e => e.stopPropagation()} // prevent canvas shortcuts while typing
        className="w-full h-full bg-transparent resize-none outline-none p-2"
        style={textStyle}
      />
    );
  }
  return (
    <p className="whitespace-pre-wrap p-2 w-full h-full overflow-hidden pointer-events-none" style={textStyle}>
      {content || <span style={{ opacity: 0.35 }}>Double-click to edit</span>}
    </p>
  );
}

function ResizeHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return (
    <div
      className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-tl cursor-se-resize z-10"
      onMouseDown={onMouseDown}
    />
  );
}

function DeleteButton({ onClick, x, y }: { onClick: () => void; x?: number; y?: number }) {
  const style = x !== undefined && y !== undefined
    ? { position: 'absolute' as const, left: x - 8, top: y - 8 }
    : { position: 'absolute' as const, top: -10, right: -10 };
  return (
    <button
      style={style}
      className="w-5 h-5 rounded-full bg-destructive flex items-center justify-center hover:scale-110 transition-transform z-20"
      onMouseDown={e => e.stopPropagation()}
      onClick={e => { e.stopPropagation(); onClick(); }}
    >
      <Trash2 className="w-2.5 h-2.5 text-white" />
    </button>
  );
}

export default function MuralElement({ element, selected, onMouseDown, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const startEdit = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (element.type === 'arrow') return;
    setEditing(true);
    setTimeout(() => {
      inputRef.current?.focus();
      const len = inputRef.current?.value.length ?? 0;
      inputRef.current?.setSelectionRange(len, len);
    }, 0);
  }, [element.type]);

  const stopEdit = useCallback(() => setEditing(false), []);

  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const startX = e.clientX, startY = e.clientY;
    const startW = element.width, startH = element.height;
    const onMove = (me: MouseEvent) => onUpdate({
      width: Math.max(60, startW + me.clientX - startX),
      height: Math.max(40, startH + me.clientY - startY),
    });
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [element.width, element.height, onUpdate]);

  const textStyle: React.CSSProperties = {
    fontSize: element.fontSize ?? 14,
    fontFamily: element.fontFamily ?? 'Inter, sans-serif',
    fontWeight: element.fontWeight ?? 'normal',
    fontStyle: element.fontStyle ?? 'normal',
    textAlign: (element.textAlign ?? 'center') as any,
    color: element.type === 'sticky' ? '#1a1a2e' : (element.textColor ?? '#ffffff'),
    lineHeight: 1.4,
  };

  const pos: React.CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    zIndex: element.zIndex,
  };

  const ring = selected ? 'ring-2 ring-primary ring-offset-1 ring-offset-transparent' : '';

  // Shared EditArea props
  const editAreaProps: EditAreaProps = {
    editing,
    content: element.content,
    textStyle,
    onUpdate,
    onBlur: stopEdit,
    inputRef,
  };

  // ── Arrow ──────────────────────────────────────────────────────────────────
  if (element.type === 'arrow') {
    const el = element as any;
    const x1 = el.x1 ?? element.x;
    const y1 = el.y1 ?? element.y;
    const x2 = el.x2 ?? element.x + element.width;
    const y2 = el.y2 ?? element.y + element.height;
    const pad = 10;
    const minX = Math.min(x1, x2) - pad;
    const minY = Math.min(y1, y2) - pad;
    const svgW = Math.abs(x2 - x1) + pad * 2;
    const svgH = Math.abs(y2 - y1) + pad * 2;
    const lx1 = x1 - minX, ly1 = y1 - minY;
    const lx2 = x2 - minX, ly2 = y2 - minY;
    return (
      <svg
        style={{ position: 'absolute', left: minX, top: minY, width: svgW, height: svgH, zIndex: element.zIndex, overflow: 'visible', cursor: 'move' }}
        onMouseDown={onMouseDown}
      >
        <defs>
          <marker id={`ah-${element.id}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L0,6 L8,3 z" fill={element.color} />
          </marker>
        </defs>
        <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} stroke="transparent" strokeWidth="12" />
        <line x1={lx1} y1={ly1} x2={lx2} y2={ly2}
          stroke={element.color} strokeWidth={selected ? 2.5 : 2}
          markerEnd={`url(#ah-${element.id})`}
        />
        {selected && <DeleteButton onClick={onDelete} x={lx2} y={ly2} />}
      </svg>
    );
  }

  // ── Sticky ─────────────────────────────────────────────────────────────────
  if (element.type === 'sticky') {
    return (
      <div style={{ ...pos, backgroundColor: element.color }}
        className={`rounded-md shadow-lg cursor-move ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <EditArea {...editAreaProps} />
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Rectangle ──────────────────────────────────────────────────────────────
  if (element.type === 'rectangle') {
    return (
      <div style={{ ...pos, backgroundColor: element.color + '22', borderColor: element.color }}
        className={`rounded-lg border-2 cursor-move ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <EditArea {...editAreaProps} />
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Circle ─────────────────────────────────────────────────────────────────
  if (element.type === 'circle') {
    return (
      <div style={{ ...pos, backgroundColor: element.color + '22', borderColor: element.color }}
        className={`rounded-full border-2 flex items-center justify-center cursor-move ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <EditArea {...editAreaProps} />
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Diamond ────────────────────────────────────────────────────────────────
  if (element.type === 'diamond') {
    return (
      <div style={pos} className="cursor-move" onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <polygon points="50,2 98,50 50,98 2,50" fill={element.color + '22'} stroke={element.color} strokeWidth="2" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <EditArea {...editAreaProps} />
        </div>
        {selected && <div className="absolute inset-0 ring-2 ring-primary pointer-events-none" />}
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Text ───────────────────────────────────────────────────────────────────
  if (element.type === 'text') {
    return (
      <div style={pos}
        className={`cursor-move ${selected ? 'ring-1 ring-primary/60 rounded' : ''}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <EditArea {...editAreaProps} />
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Class Diagram ──────────────────────────────────────────────────────────
  if (element.type === 'class-diagram') {
    const lines = element.content?.split('\n') ?? [];
    return (
      <div style={{ ...pos, borderColor: element.color }}
        className={`border-2 bg-card cursor-move overflow-hidden ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        {editing ? (
          <textarea
            ref={inputRef}
            value={element.content}
            onChange={e => onUpdate({ content: e.target.value })}
            onBlur={stopEdit}
            onMouseDown={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            placeholder={'ClassName\n+ field: Type\n+ method()'}
            className="w-full h-full bg-transparent resize-none outline-none p-2 text-xs"
            style={{ color: textStyle.color, fontFamily: textStyle.fontFamily }}
            autoFocus
          />
        ) : (
          <>
            <div className="border-b border-border px-2 py-1 text-center text-xs font-bold bg-muted" style={{ color: element.color }}>
              {lines[0] || 'ClassName'}
            </div>
            <div className="border-b border-border/50 px-2 py-1 text-[11px] min-h-[28px] whitespace-pre-wrap" style={{ color: textStyle.color }}>
              {lines.slice(1, 4).join('\n') || '+ field: Type'}
            </div>
            <div className="px-2 py-1 text-[11px] min-h-[28px] whitespace-pre-wrap" style={{ color: textStyle.color }}>
              {lines.slice(4).join('\n') || '+ method()'}
            </div>
          </>
        )}
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Interface Box ──────────────────────────────────────────────────────────
  if (element.type === 'interface-box') {
    const lines = element.content?.split('\n') ?? [];
    return (
      <div style={{ ...pos, borderColor: element.color }}
        className={`border-2 border-dashed bg-card cursor-move overflow-hidden ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        {editing ? (
          <textarea
            ref={inputRef}
            value={element.content}
            onChange={e => onUpdate({ content: e.target.value })}
            onBlur={stopEdit}
            onMouseDown={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            placeholder={'IName\n+ method()'}
            className="w-full h-full bg-transparent resize-none outline-none p-2 text-xs"
            style={{ color: textStyle.color, fontFamily: textStyle.fontFamily }}
            autoFocus
          />
        ) : (
          <>
            <div className="border-b border-dashed border-border px-2 py-1 text-center text-[10px] font-bold bg-muted/50" style={{ color: element.color }}>
              «interface»<br />{lines[0] || 'IName'}
            </div>
            <div className="px-2 py-1 text-[11px] whitespace-pre-wrap" style={{ color: textStyle.color }}>
              {lines.slice(1).join('\n') || '+ method()'}
            </div>
          </>
        )}
        {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Database ───────────────────────────────────────────────────────────────
  if (element.type === 'database-icon') {
    return (
      <div style={pos} className={`flex flex-col items-center justify-center cursor-move ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <Database className="w-10 h-10 flex-shrink-0" style={{ color: element.color }} />
        {editing ? (
          <input
            autoFocus
            value={element.content}
            onChange={e => onUpdate({ content: e.target.value })}
            onBlur={stopEdit}
            onMouseDown={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            className="mt-1 text-xs text-center bg-transparent outline-none border-b border-primary w-full px-1"
            style={{ color: textStyle.color }}
          />
        ) : (
          <span className="text-xs mt-1 text-center px-1" style={{ color: textStyle.color }}>
            {element.content || 'Database'}
          </span>
        )}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  // ── Server ─────────────────────────────────────────────────────────────────
  if (element.type === 'server-icon') {
    return (
      <div style={pos} className={`flex flex-col items-center justify-center cursor-move ${ring}`}
        onMouseDown={onMouseDown} onDoubleClick={startEdit}>
        <Server className="w-10 h-10 flex-shrink-0" style={{ color: element.color }} />
        {editing ? (
          <input
            autoFocus
            value={element.content}
            onChange={e => onUpdate({ content: e.target.value })}
            onBlur={stopEdit}
            onMouseDown={e => e.stopPropagation()}
            onKeyDown={e => e.stopPropagation()}
            className="mt-1 text-xs text-center bg-transparent outline-none border-b border-primary w-full px-1"
            style={{ color: textStyle.color }}
          />
        ) : (
          <span className="text-xs mt-1 text-center px-1" style={{ color: textStyle.color }}>
            {element.content || 'Server'}
          </span>
        )}
        {selected && <DeleteButton onClick={onDelete} />}
      </div>
    );
  }

  return null;
}
