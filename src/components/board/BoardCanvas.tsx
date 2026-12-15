import { useRef, useState, useCallback, useEffect } from 'react';
import { useBoardElements, type BoardElement } from '@/hooks/useBoardElements';
import { useCursorPresence } from '@/hooks/useCursorPresence';
import BoardToolbar from './BoardToolbar';
import CanvasElement from './CanvasElement';
import CommentPin from './CommentPin';
import CursorOverlay from './CursorOverlay';

interface Props {
  boardId: string;
}

export default function BoardCanvas({ boardId }: Props) {
  const { elements, comments, loading, addElement, updateElement, deleteElement, addComment, resolveComment } = useBoardElements(boardId);
  const { cursors, updateCursor } = useCursorPresence(boardId);

  const canvasRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [tool, setTool] = useState<'select' | 'sticky' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'comment' | 'image' | 'connector' | 'hand'>('select');
  const [selectedColor, setSelectedColor] = useState('#fbbf24');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [connectorStart, setConnectorStart] = useState<{ x: number; y: number } | null>(null);

  const screenToCanvas = useCallback((sx: number, sy: number) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return {
      x: (sx - rect.left - pan.x) / zoom,
      y: (sy - rect.top - pan.y) / zoom,
    };
  }, [pan, zoom]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
      
      switch (e.key.toLowerCase()) {
        case 'v': setTool('select'); break;
        case 'h': setTool('hand'); break;
        case 's': setTool('sticky'); break;
        case 'r': setTool('rectangle'); break;
        case 'd': setTool('diamond'); break;
        case 'c': setTool('circle'); break;
        case 't': setTool('text'); break;
        case 'l': setTool('connector'); break;
        case 'i': setTool('image'); break;
        case 'delete': case 'backspace':
          if (selectedId) {
            deleteElement(selectedId);
            setSelectedId(null);
          }
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId, deleteElement]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const canvasPos = screenToCanvas(e.clientX, e.clientY);
    updateCursor(canvasPos.x, canvasPos.y);

    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }

    if (draggingId) {
      const pos = screenToCanvas(e.clientX, e.clientY);
      updateElement(draggingId, { x: pos.x - dragOffset.x, y: pos.y - dragOffset.y });
    }
  }, [isPanning, panStart, draggingId, dragOffset, screenToCanvas, updateCursor, updateElement]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const isHandTool = tool === 'hand';
    if (e.button === 1 || isHandTool || (e.button === 0 && tool === 'select' && !draggingId && e.target === canvasRef.current?.firstChild)) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    if (tool === 'connector') {
      const pos = screenToCanvas(e.clientX, e.clientY);
      if (!connectorStart) {
        setConnectorStart({ x: pos.x, y: pos.y });
      } else {
        addElement({
          type: 'connector',
          x: Math.min(connectorStart.x, pos.x),
          y: Math.min(connectorStart.y, pos.y),
          width: Math.abs(pos.x - connectorStart.x),
          height: Math.abs(pos.y - connectorStart.y),
          content: '',
          color: selectedColor,
          style: { startX: connectorStart.x, startY: connectorStart.y, endX: pos.x, endY: pos.y },
          source_id: null,
          target_id: null,
          z_index: elements.length,
        });
        setConnectorStart(null);
        setTool('select');
      }
      return;
    }

    if (tool === 'image') {
      fileInputRef.current?.click();
      return;
    }

    if (tool !== 'select' && tool !== 'comment' && tool !== 'hand' && e.target === canvasRef.current?.firstChild) {
      const pos = screenToCanvas(e.clientX, e.clientY);
      addElement({
        type: tool,
        x: pos.x,
        y: pos.y,
        width: tool === 'text' ? 200 : 150,
        height: tool === 'text' ? 40 : tool === 'diamond' || tool === 'circle' ? 100 : 100,
        content: tool === 'text' ? 'Double click to edit' : tool === 'sticky' ? 'New note' : '',
        color: selectedColor,
        style: {},
        source_id: null,
        target_id: null,
        z_index: elements.length,
      });
      setTool('select');
    }

    if (tool === 'comment' && e.target === canvasRef.current?.firstChild) {
      const pos = screenToCanvas(e.clientX, e.clientY);
      const content = prompt('Enter comment:');
      if (content) addComment(pos.x, pos.y, content);
      setTool('select');
    }
  }, [tool, pan, elements.length, screenToCanvas, addElement, addComment, draggingId, selectedColor, connectorStart]);

  const handleMouseUp = useCallback(() => {
    setIsPanning(false);
    setDraggingId(null);
  }, []);

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setZoom((z) => Math.min(3, Math.max(0.1, z * delta)));
  }, []);

  const handleElementMouseDown = useCallback((e: React.MouseEvent, el: BoardElement) => {
    e.stopPropagation();
    if (tool !== 'select') return;
    setSelectedId(el.id);
    setDraggingId(el.id);
    const pos = screenToCanvas(e.clientX, e.clientY);
    setDragOffset({ x: pos.x - el.x, y: pos.y - el.y });
  }, [tool, screenToCanvas]);

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const pos = { x: -pan.x / zoom + 100, y: -pan.y / zoom + 100 };
      addElement({
        type: 'rectangle',
        x: pos.x,
        y: pos.y,
        width: 200,
        height: 200,
        content: '',
        color: 'transparent',
        style: { backgroundImage: event.target?.result as string },
        source_id: null,
        target_id: null,
        z_index: elements.length,
      });
    };
    reader.readAsDataURL(file);
    setTool('select');
  }, [addElement, elements.length, pan, zoom]);

  const handleClearAll = useCallback(() => {
    if (confirm('Clear all elements? This cannot be undone.')) {
      elements.forEach(el => deleteElement(el.id));
    }
  }, [elements, deleteElement]);

  if (loading) {
    return null;
  }

  return (
    <div className="flex flex-col h-full">
      <BoardToolbar 
        tool={tool} 
        setTool={setTool} 
        zoom={zoom} 
        setZoom={setZoom}
        selectedColor={selectedColor}
        setSelectedColor={setSelectedColor}
        onClearAll={handleClearAll}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageUpload}
      />
      <div
        ref={canvasRef}
        className="flex-1 overflow-hidden relative"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
        style={{ 
          background: 'hsl(228 12% 6%)', 
          cursor: tool === 'hand' ? 'grab' : isPanning ? 'grabbing' : tool === 'connector' ? 'crosshair' : 'default'
        }}
      >
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            position: 'absolute',
            inset: 0,
          }}
        >
          <svg className="absolute inset-0 w-[10000px] h-[10000px] -translate-x-[5000px] -translate-y-[5000px] pointer-events-none">
            <defs>
              <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
                <circle cx="15" cy="15" r="1" fill="hsl(228 10% 18%)" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>

          {elements.map((el) => (
            <CanvasElement
              key={el.id}
              element={el}
              selected={selectedId === el.id}
              onMouseDown={(e) => handleElementMouseDown(e, el)}
              onUpdate={(updates) => updateElement(el.id, updates)}
              onDelete={() => deleteElement(el.id)}
            />
          ))}

          {comments.filter((c) => !c.resolved).map((c) => (
            <CommentPin key={c.id} comment={c} onResolve={() => resolveComment(c.id)} />
          ))}

          {connectorStart && (
            <div className="absolute text-xs text-primary bg-primary/10 px-2 py-1 rounded" style={{ left: connectorStart.x, top: connectorStart.y - 30 }}>
              Click to finish connector
            </div>
          )}
        </div>

        <CursorOverlay cursors={cursors} pan={pan} zoom={zoom} />
      </div>
    </div>
  );
}
