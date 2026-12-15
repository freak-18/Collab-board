import { useRef, useEffect, useState, useCallback } from 'react';

interface DrawingCanvasProps {
  socket: any;
  boardId: string;
  currentTool: string;
  currentColor: string;
  brushSize: number;
  enabled: boolean;
}

export default function DrawingCanvas({ socket, boardId, currentTool, currentColor, brushSize, enabled }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const shapeStartRef = useRef<{ x: number; y: number } | null>(null);
  const tempCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      setContext(ctx);
    }

    const handleResize = () => {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      tempCanvas.getContext('2d')?.drawImage(canvas, 0, 0);
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const newCtx = canvas.getContext('2d');
      if (newCtx) {
        newCtx.drawImage(tempCanvas, 0, 0);
        newCtx.lineCap = 'round';
        newCtx.lineJoin = 'round';
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!socket || !context) return;

    socket.on('draw', (drawData: any) => {
      if (Array.isArray(drawData)) {
        drawData.forEach(d => drawLine(d));
      } else {
        if (drawData.type) drawShape(drawData);
        else drawLine(drawData);
      }
    });

    socket.on('canvas-cleared', () => {
      const canvas = canvasRef.current;
      if (canvas && context) {
        context.clearRect(0, 0, canvas.width, canvas.height);
      }
    });

    return () => {
      socket.off('draw');
      socket.off('canvas-cleared');
    };
  }, [socket, context]);

  const drawLine = useCallback(({ x0, y0, x1, y1, color, size }: any) => {
    if (!context) return;
    context.strokeStyle = color;
    context.lineWidth = size;
    context.beginPath();
    context.moveTo(x0, y0);
    context.lineTo(x1, y1);
    context.stroke();
  }, [context]);

  const drawShape = useCallback((shape: any) => {
    if (!context) return;
    const { type, x0, y0, x1, y1, color, size } = shape;
    context.strokeStyle = color;
    context.lineWidth = size;
    context.beginPath();

    switch (type) {
      case 'rectangle':
        context.rect(x0, y0, x1 - x0, y1 - y0);
        break;
      case 'circle': {
        const radius = Math.sqrt(Math.pow(x1 - x0, 2) + Math.pow(y1 - y0, 2));
        context.arc(x0, y0, radius, 0, 2 * Math.PI);
        break;
      }
      case 'line':
        context.moveTo(x0, y0);
        context.lineTo(x1, y1);
        break;
      case 'arrow': {
        const angle = Math.atan2(y1 - y0, x1 - x0);
        const headLength = 15;
        context.moveTo(x0, y0);
        context.lineTo(x1, y1);
        context.lineTo(x1 - headLength * Math.cos(angle - Math.PI / 6), y1 - headLength * Math.sin(angle - Math.PI / 6));
        context.moveTo(x1, y1);
        context.lineTo(x1 - headLength * Math.cos(angle + Math.PI / 6), y1 - headLength * Math.sin(angle + Math.PI / 6));
        break;
      }
    }
    context.stroke();
  }, [context]);

  const floodFill = useCallback((x: number, y: number) => {
    if (!context || !canvasRef.current || currentTool !== 'fill') return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const canvasX = Math.floor(x - rect.left);
    const canvasY = Math.floor(y - rect.top);
    
    context.fillStyle = currentColor;
    context.fillRect(canvasX - 10, canvasY - 10, 20, 20);
  }, [context, currentTool, currentColor]);

  const startDrawing = useCallback((e: React.MouseEvent) => {
    if (!enabled) return;
    
    if (currentTool === 'fill') {
      floodFill(e.clientX, e.clientY);
      return;
    }
    
    setIsDrawing(true);
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'pen' || currentTool === 'paintbrush' || currentTool === 'eraser') {
      lastPointRef.current = { x, y };
    } else if (['rectangle', 'circle', 'line', 'arrow'].includes(currentTool)) {
      shapeStartRef.current = { x, y };
      if (!tempCanvasRef.current && canvasRef.current) {
        tempCanvasRef.current = document.createElement('canvas');
        tempCanvasRef.current.width = canvasRef.current.width;
        tempCanvasRef.current.height = canvasRef.current.height;
      }
      const tempCtx = tempCanvasRef.current?.getContext('2d');
      if (tempCtx && canvasRef.current) {
        tempCtx.drawImage(canvasRef.current, 0, 0);
      }
    }
  }, [enabled, currentTool, floodFill]);

  const draw = useCallback((e: React.MouseEvent) => {
    if (!isDrawing || !enabled || !context) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x1 = e.clientX - rect.left;
    const y1 = e.clientY - rect.top;

    if ((currentTool === 'pen' || currentTool === 'paintbrush') && lastPointRef.current) {
      const { x: x0, y: y0 } = lastPointRef.current;
      const drawData = { x0, y0, x1, y1, color: currentColor, size: currentTool === 'paintbrush' ? brushSize * 2 : brushSize };
      drawLine(drawData);
      socket?.emit('draw', { boardId, drawData });
      lastPointRef.current = { x: x1, y: y1 };
    } else if (currentTool === 'eraser' && lastPointRef.current) {
      const { x: x0, y: y0 } = lastPointRef.current;
      const eraserSize = brushSize * 8;
      context.globalCompositeOperation = 'destination-out';
      const eraseData = { x0, y0, x1, y1, color: 'rgba(0,0,0,1)', size: eraserSize };
      drawLine(eraseData);
      socket?.emit('draw', { boardId, drawData: eraseData });
      context.globalCompositeOperation = 'source-over';
      lastPointRef.current = { x: x1, y: y1 };
    } else if (['rectangle', 'circle', 'line', 'arrow'].includes(currentTool) && shapeStartRef.current && canvasRef.current) {
      context.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      if (tempCanvasRef.current) {
        context.drawImage(tempCanvasRef.current, 0, 0);
      }
      drawShape({
        type: currentTool,
        x0: shapeStartRef.current.x,
        y0: shapeStartRef.current.y,
        x1,
        y1,
        color: currentColor,
        size: brushSize
      });
    }
  }, [isDrawing, enabled, context, currentTool, currentColor, brushSize, boardId, socket, drawLine, drawShape]);

  const stopDrawing = useCallback((e?: React.MouseEvent) => {
    if (!isDrawing) return;

    if (['rectangle', 'circle', 'line', 'arrow'].includes(currentTool) && shapeStartRef.current && e) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect) {
        const x1 = e.clientX - rect.left;
        const y1 = e.clientY - rect.top;
        const shapeData = {
          type: currentTool,
          x0: shapeStartRef.current.x,
          y0: shapeStartRef.current.y,
          x1,
          y1,
          color: currentColor,
          size: brushSize
        };
        socket?.emit('draw', { boardId, drawData: shapeData });
        shapeStartRef.current = null;
      }
    }

    setIsDrawing(false);
    lastPointRef.current = null;
  }, [isDrawing, currentTool, currentColor, brushSize, boardId, socket]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ 
        cursor: enabled ? 'crosshair' : 'default',
        pointerEvents: enabled ? 'auto' : 'none',
        zIndex: enabled ? 30 : 1
      }}
      onMouseDown={startDrawing}
      onMouseMove={draw}
      onMouseUp={stopDrawing}
      onMouseLeave={stopDrawing}
    />
  );
}
