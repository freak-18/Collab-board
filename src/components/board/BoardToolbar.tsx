import { MousePointer2, StickyNote, Square, Diamond, Circle, Type, MessageCircle, ZoomIn, ZoomOut, Image, Minus, Hand, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

type Tool = 'select' | 'sticky' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'comment' | 'image' | 'connector' | 'hand';

const tools: { id: Tool; icon: typeof MousePointer2; label: string }[] = [
  { id: 'select', icon: MousePointer2, label: 'Select (V)' },
  { id: 'hand', icon: Hand, label: 'Pan (H)' },
  { id: 'sticky', icon: StickyNote, label: 'Sticky Note (S)' },
  { id: 'rectangle', icon: Square, label: 'Rectangle (R)' },
  { id: 'diamond', icon: Diamond, label: 'Diamond (D)' },
  { id: 'circle', icon: Circle, label: 'Circle (C)' },
  { id: 'text', icon: Type, label: 'Text (T)' },
  { id: 'connector', icon: Minus, label: 'Connector (L)' },
  { id: 'image', icon: Image, label: 'Image (I)' },
  { id: 'comment', icon: MessageCircle, label: 'Comment' },
];

const colors = [
  { name: 'Yellow', value: '#fbbf24' },
  { name: 'Pink', value: '#f472b6' },
  { name: 'Blue', value: '#60a5fa' },
  { name: 'Green', value: '#34d399' },
  { name: 'Purple', value: '#a78bfa' },
  { name: 'Orange', value: '#fb923c' },
  { name: 'Red', value: '#f87171' },
];

interface Props {
  tool: Tool;
  setTool: (t: Tool) => void;
  zoom: number;
  setZoom: (z: number | ((z: number) => number)) => void;
  selectedColor: string;
  setSelectedColor: (c: string) => void;
  onClearAll?: () => void;
}

export default function BoardToolbar({ tool, setTool, zoom, setZoom, selectedColor, setSelectedColor, onClearAll }: Props) {
  return (
    <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="flex items-center gap-1">
        {tools.map((t) => (
          <Button
            key={t.id}
            variant={tool === t.id ? 'default' : 'ghost'}
            size="sm"
            className="h-8 w-8 p-0"
            title={t.label}
            onClick={() => setTool(t.id)}
          >
            <t.icon className="w-4 h-4" />
          </Button>
        ))}

        <Separator orientation="vertical" className="h-5 mx-2" />

        {colors.map((c) => (
          <button
            key={c.value}
            className={`w-6 h-6 rounded border-2 transition-all ${
              selectedColor === c.value ? 'border-foreground scale-110' : 'border-border hover:scale-105'
            }`}
            style={{ backgroundColor: c.value }}
            title={c.name}
            onClick={() => setSelectedColor(c.value)}
          />
        ))}
      </div>

      <div className="flex items-center gap-2">
        {onClearAll && (
          <>
            <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={onClearAll}>
              <Trash2 className="w-3 h-3 mr-1" /> Clear All
            </Button>
            <Separator orientation="vertical" className="h-5" />
          </>
        )}
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setZoom((z) => Math.min(3, z * 1.2))}>
          <ZoomIn className="w-4 h-4" />
        </Button>
        <span className="text-xs text-muted-foreground font-mono w-12 text-center">{Math.round(zoom * 100)}%</span>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setZoom((z) => Math.max(0.1, z * 0.8))}>
          <ZoomOut className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 text-xs" onClick={() => setZoom(1)}>
          Reset
        </Button>
      </div>
    </div>
  );
}
