import { useState } from 'react';
import { X, Square, Circle, Diamond, Triangle, FileText, Database, Server, GitBranch, StickyNote, Type } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface ShapesToolboxProps {
  onShapeSelect: (shape: string) => void;
}

const shapeCategories = [
  {
    name: 'Basic Shapes',
    shapes: [
      { type: 'rectangle', label: 'Rectangle', icon: '▭' },
      { type: 'circle', label: 'Circle', icon: '⚪' },
      { type: 'diamond', label: 'Diamond', icon: '◆' },
      { type: 'triangle', label: 'Triangle', icon: '▲' },
      { type: 'sticky', label: 'Sticky Note', icon: '📝' },
      { type: 'text', label: 'Text', icon: '📄' },
    ]
  },
  {
    name: 'UML Diagrams',
    shapes: [
      { type: 'class-diagram', label: 'Class Diagram', icon: '📋' },
      { type: 'interface-box', label: 'Interface', icon: '🔲' },
      { type: 'mind-map', label: 'Mind Map', icon: '🧠' },
    ]
  },
  {
    name: 'Architecture',
    shapes: [
      { type: 'database-icon', label: 'Database', icon: '🗄️' },
      { type: 'server-icon', label: 'Server', icon: '🖥️' },
    ]
  },
  {
    name: 'Relationships',
    shapes: [
      { type: 'arrow', label: 'Arrow', icon: '→' },
      { type: 'curved-connector', label: 'Curved Line', icon: '↝' },
    ]
  },
];

export default function ShapesToolbox({ onShapeSelect }: ShapesToolboxProps) {
  const [open, setOpen] = useState(false);

  const handleShapeClick = (shapeType: string) => {
    onShapeSelect(shapeType);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-8">
          <Square className="w-4 h-4 mr-2" />
          Shapes
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Shape Library</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {shapeCategories.map((category) => (
            <div key={category.name}>
              <h3 className="text-sm font-semibold mb-3 text-muted-foreground">{category.name}</h3>
              <div className="grid grid-cols-3 gap-3">
                {category.shapes.map((shape) => (
                  <button
                    key={shape.type}
                    onClick={() => handleShapeClick(shape.type)}
                    className="flex items-center gap-3 p-4 bg-muted hover:bg-accent border border-border rounded-lg transition-colors group"
                  >
                    <span className="text-3xl">{shape.icon}</span>
                    <span className="font-medium text-sm group-hover:text-primary transition-colors">{shape.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
