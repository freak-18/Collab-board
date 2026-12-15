import { AppWindow, Circle, Diamond, Ellipsis, RectangleHorizontal, Square, Triangle, X } from 'lucide-react';

function ShapesToolbox({ isVisible, onClose }) {
  const onDragStart = (event, nodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  const shapes = [
    { type: 'rectangle', label: 'Rectangle', icon: RectangleHorizontal, tone: 'bg-sky-500/15 text-sky-300' },
    { type: 'circle', label: 'Circle', icon: Circle, tone: 'bg-cyan-500/15 text-cyan-300' },
    { type: 'diamond', label: 'Diamond', icon: Diamond, tone: 'bg-violet-500/15 text-violet-300' },
    { type: 'square', label: 'Square', icon: Square, tone: 'bg-indigo-500/15 text-indigo-300' },
    { type: 'ellipse', label: 'Ellipse', icon: Ellipsis, tone: 'bg-blue-500/15 text-blue-300' },
    { type: 'parallelogram', label: 'Parallelogram', icon: AppWindow, tone: 'bg-emerald-500/15 text-emerald-300' },
    { type: 'triangle', label: 'Triangle', icon: Triangle, tone: 'bg-amber-500/15 text-amber-300' },
    { type: 'rounded', label: 'Rounded', icon: RectangleHorizontal, tone: 'bg-rose-500/15 text-rose-300' },
  ];

  if (!isVisible) return null;

  return (
    <div className="absolute left-0 top-0 w-72 h-full z-50 overflow-y-auto border-r border-primary/20 bg-gradient-to-b from-primary/10 via-card/95 to-card/95 shadow-2xl backdrop-blur-md">
      <div className="sticky top-0 border-b border-primary/20 bg-card/95 p-4 backdrop-blur-md flex items-center justify-between">
        <h3 className="font-semibold text-foreground">Basic Shapes</h3>
        <button
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
          title="Close"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="p-4 space-y-2">
        {shapes.map((shape) => {
          const Icon = shape.icon;

          return (
            <div
              key={shape.type}
              draggable
              onDragStart={(e) => onDragStart(e, shape.type)}
              className="group flex cursor-move items-center gap-3 rounded-xl border border-border/70 bg-card/70 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
            >
              <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${shape.tone}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="font-medium text-foreground transition-colors group-hover:text-primary">{shape.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ShapesToolbox;
