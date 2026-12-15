import { X } from 'lucide-react';

const onDragStart = (event, template) => {
  event.dataTransfer.setData('application/reactflow', JSON.stringify(template));
  event.dataTransfer.effectAllowed = 'move';
};

export default function ClassDiagramToolbox({ onClose }) {
  return (
    <div className="h-full border-r border-primary/20 bg-gradient-to-b from-primary/10 via-card/95 to-card/95 p-4 shadow-2xl backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between border-b border-primary/20 pb-2">
        <h3 className="font-semibold text-foreground">Class Diagram</h3>
        <button
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4">
        <div
          className="cursor-move rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
          draggable
          onDragStart={(e) =>
            onDragStart(e, {
              type: 'class',
              data: {
                className: 'Classname',
                attributes: ['+ field: type'],
                methods: ['+ method()'],
              },
            })
          }
        >
          <div className="w-full border-2 border-foreground text-[10px] bg-card shadow-sm">
            <div className="border-b-2 border-foreground bg-muted text-center font-semibold py-1">
              Classname
            </div>
            <div className="border-b-2 border-foreground px-2 py-1">+ field: type</div>
            <div className="px-2 py-1">+ method(type): type</div>
          </div>
        </div>

        <div
          className="cursor-move rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
          draggable
          onDragStart={(e) =>
            onDragStart(e, {
              type: 'class',
              data: {
                className: 'Classname',
                attributes: ['+ field: type', '+ field: type', '+ field: type'],
                methods: [],
              },
            })
          }
        >
          <div className="w-full border-2 border-foreground text-[10px] bg-card shadow-sm">
            <div className="border-b-2 border-foreground bg-muted text-center font-semibold py-1">
              Classname
            </div>
            <div className="px-2 py-1 space-y-1">
              + field: type
              <br />
              + field: type
              <br />
              + field: type
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
