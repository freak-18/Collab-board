import { ArrowRight, GitBranch, X } from 'lucide-react';

export default function RelationshipToolbox({ onClose }) {
  const relationships = [
    { type: 'association', label: 'Association', icon: '-----' },
    { type: 'inheritance', label: 'Inheritance', icon: '---|>' },
    { type: 'realization', label: 'Realization', icon: '- -|>' },
    { type: 'composition', label: 'Composition', icon: '<>---' },
    { type: 'aggregation', label: 'Aggregation', icon: '< >--' },
    { type: 'dependency', label: 'Dependency', icon: '- - ->' },
  ];

  const onDragStart = (e, relationType) => {
    e.dataTransfer.setData('uml-relation', relationType);
    e.dataTransfer.effectAllowed = 'move';
  };

  const onSelectRelation = (relationType) => {
    window.dispatchEvent(
      new CustomEvent('flowboard:relationship-selected', {
        detail: { relationType },
      })
    );
  };

  return (
    <div className="h-full border-r border-primary/20 bg-gradient-to-b from-primary/10 via-card/95 to-card/95 p-4 shadow-2xl backdrop-blur-md">
      <div className="mb-3 flex items-center justify-between border-b border-primary/20 pb-2">
        <h4 className="font-semibold text-foreground">Relationships</h4>
        <button
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
          title="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">Drag a relationship onto canvas, then connect nodes</p>
      <div className="space-y-2">
        {relationships.map((rel) => (
          <div
            key={rel.type}
            draggable
            onDragStart={(e) => onDragStart(e, rel.type)}
            onClick={() => onSelectRelation(rel.type)}
            className="flex cursor-move items-center justify-between rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
          >
            <span className="text-sm font-medium text-foreground">{rel.label}</span>
            <span className="flex items-center gap-2 text-primary">
              <GitBranch className="h-4 w-4" />
              <span className="font-mono text-xs">{rel.icon}</span>
              <ArrowRight className="h-3.5 w-3.5 opacity-70" />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
