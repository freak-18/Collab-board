import { useState, useRef, useCallback } from 'react';
import type { BoardElement } from '@/hooks/useBoardElements';
import { Trash2 } from 'lucide-react';

interface Props {
  element: BoardElement;
  selected: boolean;
  onMouseDown: (e: React.MouseEvent) => void;
  onUpdate: (updates: Partial<BoardElement>) => void;
  onDelete: () => void;
}

export default function CanvasElement({ element, selected, onMouseDown, onUpdate, onDelete }: Props) {
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (element.type === 'connector') return;
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [element.type]);

  const handleBlur = useCallback(() => {
    setEditing(false);
  }, []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ content: e.target.value });
  }, [onUpdate]);

  // Resize handle
  const [resizing, setResizing] = useState(false);
  const handleResizeMouseDown = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setResizing(true);
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = element.width;
    const startH = element.height;

    const onMove = (me: MouseEvent) => {
      onUpdate({
        width: Math.max(60, startW + (me.clientX - startX)),
        height: Math.max(40, startH + (me.clientY - startY)),
      });
    };
    const onUp = () => {
      setResizing(false);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  }, [element.width, element.height, onUpdate]);

  const shapeStyle: React.CSSProperties = {
    position: 'absolute',
    left: element.x,
    top: element.y,
    width: element.width,
    height: element.height,
    zIndex: element.z_index,
  };

  const renderShape = () => {
    switch (element.type) {
      case 'connector':
        const style = element.style as any;
        const startX = style?.startX || element.x;
        const startY = style?.startY || element.y;
        const endX = style?.endX || element.x + element.width;
        const endY = style?.endY || element.y + element.height;
        return (
          <svg
            style={{ position: 'absolute', left: Math.min(startX, endX), top: Math.min(startY, endY), zIndex: element.z_index, pointerEvents: 'none' }}
            width={Math.abs(endX - startX)}
            height={Math.abs(endY - startY)}
          >
            <line
              x1={startX < endX ? 0 : Math.abs(endX - startX)}
              y1={startY < endY ? 0 : Math.abs(endY - startY)}
              x2={startX < endX ? Math.abs(endX - startX) : 0}
              y2={startY < endY ? Math.abs(endY - startY) : 0}
              stroke={element.color}
              strokeWidth="3"
              markerEnd="url(#arrowhead)"
            />
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                <polygon points="0 0, 10 3, 0 6" fill={element.color} />
              </marker>
            </defs>
          </svg>
        );

      case 'sticky':
        return (
          <div
            style={{ ...shapeStyle, backgroundColor: element.color }}
            className={`rounded-md shadow-lg p-3 cursor-move ${selected ? 'ring-2 ring-primary' : ''}`}
            onMouseDown={onMouseDown}
            onDoubleClick={handleDoubleClick}
          >
            {editing ? (
              <textarea
                ref={inputRef}
                value={element.content}
                onChange={handleChange}
                onBlur={handleBlur}
                className="w-full h-full bg-transparent resize-none outline-none text-sm text-gray-900 font-medium"
              />
            ) : (
              <p className="text-sm text-gray-900 font-medium whitespace-pre-wrap">{element.content}</p>
            )}
            {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
            {selected && <DeleteButton onClick={onDelete} />}
          </div>
        );

      case 'rectangle':
        const bgImage = (element.style as any)?.backgroundImage;
        return (
          <div
            style={{ ...shapeStyle, borderColor: element.color, ...(bgImage && { backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }) }}
            className={`rounded-lg border-2 bg-card/80 p-3 cursor-move ${selected ? 'ring-2 ring-primary' : ''}`}
            onMouseDown={onMouseDown}
            onDoubleClick={handleDoubleClick}
          >
            {!bgImage && (editing ? (
              <textarea ref={inputRef} value={element.content} onChange={handleChange} onBlur={handleBlur}
                className="w-full h-full bg-transparent resize-none outline-none text-sm text-foreground" />
            ) : (
              <p className="text-sm text-foreground whitespace-pre-wrap">{element.content}</p>
            ))}
            {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
            {selected && <DeleteButton onClick={onDelete} />}
          </div>
        );

      case 'diamond':
        return (
          <div style={{ ...shapeStyle }} onMouseDown={onMouseDown} onDoubleClick={handleDoubleClick} className="cursor-move">
            <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
              <polygon points="50,2 98,50 50,98 2,50" fill="hsl(228 12% 11%)" stroke={element.color} strokeWidth="2" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center p-4">
              {editing ? (
                <textarea ref={inputRef} value={element.content} onChange={handleChange} onBlur={handleBlur}
                  className="bg-transparent resize-none outline-none text-xs text-foreground text-center w-2/3" />
              ) : (
                <p className="text-xs text-foreground text-center">{element.content}</p>
              )}
            </div>
            {selected && <div className="absolute inset-0 ring-2 ring-primary rounded-sm pointer-events-none" />}
            {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
            {selected && <DeleteButton onClick={onDelete} />}
          </div>
        );

      case 'circle':
        return (
          <div
            style={{ ...shapeStyle, borderColor: element.color }}
            className={`rounded-full border-2 bg-card/80 flex items-center justify-center cursor-move ${selected ? 'ring-2 ring-primary' : ''}`}
            onMouseDown={onMouseDown}
            onDoubleClick={handleDoubleClick}
          >
            {editing ? (
              <textarea ref={inputRef} value={element.content} onChange={handleChange} onBlur={handleBlur}
                className="bg-transparent resize-none outline-none text-xs text-foreground text-center w-2/3" />
            ) : (
              <p className="text-xs text-foreground text-center">{element.content}</p>
            )}
            {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
            {selected && <DeleteButton onClick={onDelete} />}
          </div>
        );

      case 'text':
        return (
          <div
            style={{ ...shapeStyle }}
            className={`cursor-move ${selected ? 'ring-1 ring-primary/50 rounded' : ''}`}
            onMouseDown={onMouseDown}
            onDoubleClick={handleDoubleClick}
          >
            {editing ? (
              <textarea ref={inputRef} value={element.content} onChange={handleChange} onBlur={handleBlur}
                className="w-full h-full bg-transparent resize-none outline-none text-sm text-foreground" />
            ) : (
              <p className="text-sm text-foreground whitespace-pre-wrap">{element.content}</p>
            )}
            {selected && <ResizeHandle onMouseDown={handleResizeMouseDown} />}
            {selected && <DeleteButton onClick={onDelete} />}
          </div>
        );

      default:
        return null;
    }
  };

  return renderShape();
}

function ResizeHandle({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) {
  return (
    <div
      className="absolute bottom-0 right-0 w-3 h-3 bg-primary rounded-tl cursor-se-resize"
      onMouseDown={onMouseDown}
    />
  );
}

function DeleteButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-destructive flex items-center justify-center hover:scale-110 transition-transform"
      onClick={(e) => { e.stopPropagation(); onClick(); }}
    >
      <Trash2 className="w-3 h-3 text-destructive-foreground" />
    </button>
  );
}
