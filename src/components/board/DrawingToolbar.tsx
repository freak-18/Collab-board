import { Pen, Paintbrush, Square, Circle, Minus, ArrowRight, Eraser, Trash2, StickyNote, PaintBucket } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DrawingToolbarProps {
  currentTool: string;
  setCurrentTool: (tool: string) => void;
  currentColor: string;
  setCurrentColor: (color: string) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  onClear: () => void;
  onAddNote: () => void;
  drawingEnabled: boolean;
}

const COLORS = ['#000000', '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#FFD93D', '#6BCF7F'];
const SIZES = [
  { value: 1, label: 'Thin' },
  { value: 2, label: 'Medium' },
  { value: 4, label: 'Thick' },
  { value: 8, label: 'Bold' }
];

export default function DrawingToolbar({
  currentTool,
  setCurrentTool,
  currentColor,
  setCurrentColor,
  brushSize,
  setBrushSize,
  onClear,
  onAddNote,
  drawingEnabled
}: DrawingToolbarProps) {
  if (!drawingEnabled) return null;

  return (
    <div className="absolute top-4 left-4 bg-card border border-border rounded-lg shadow-lg p-2 flex flex-col gap-2 z-10">
      <div className="flex flex-col gap-1">
        <Button
          variant={currentTool === 'pen' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('pen')}
          title="Pen"
        >
          <Pen className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'paintbrush' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('paintbrush')}
          title="Paintbrush"
        >
          <Paintbrush className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'fill' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('fill')}
          title="Fill 🪣"
        >
          <PaintBucket className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'rectangle' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('rectangle')}
          title="Rectangle"
        >
          <Square className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'circle' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('circle')}
          title="Circle"
        >
          <Circle className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'line' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('line')}
          title="Line"
        >
          <Minus className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'arrow' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('arrow')}
          title="Arrow"
        >
          <ArrowRight className="w-4 h-4" />
        </Button>
        <Button
          variant={currentTool === 'eraser' ? 'default' : 'ghost'}
          size="sm"
          onClick={() => setCurrentTool('eraser')}
          title="Eraser"
        >
          <Eraser className="w-4 h-4" />
        </Button>
      </div>

      <div className="h-px bg-border" />

      <div className="flex flex-col gap-1">
        {COLORS.map((color) => (
          <button
            key={color}
            onClick={() => setCurrentColor(color)}
            className={`w-8 h-8 rounded border-2 transition-all ${
              currentColor === color ? 'border-primary scale-110' : 'border-border'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
        <input
          type="color"
          value={currentColor}
          onChange={(e) => setCurrentColor(e.target.value)}
          className="w-8 h-8 rounded border-2 border-border cursor-pointer"
          title="Custom color"
        />
      </div>

      <div className="h-px bg-border" />

      <div className="flex flex-col gap-1">
        {SIZES.map((size) => (
          <Button
            key={size.value}
            variant={brushSize === size.value ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setBrushSize(size.value)}
            className="text-xs"
          >
            {size.label}
          </Button>
        ))}
      </div>

      <div className="h-px bg-border" />

      <Button variant="ghost" size="sm" onClick={onAddNote} title="Add sticky note">
        <StickyNote className="w-4 h-4" />
      </Button>

      <Button variant="ghost" size="sm" onClick={onClear} title="Clear canvas">
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );
}
