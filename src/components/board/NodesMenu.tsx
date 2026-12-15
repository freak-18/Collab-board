import type { LucideIcon } from 'lucide-react';
import {
  AppWindow,
  ArrowRight,
  Boxes,
  Circle,
  Diamond,
  Ellipsis,
  GitBranch,
  Link2,
  Network,
  RectangleHorizontal,
  Square,
  Triangle,
  UserRound,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface NodesMenuProps {
  onToolboxChange?: (toolbox: string | null) => void;
}

interface ToolboxItem {
  type: string;
  label: string;
  icon: LucideIcon;
  tone: string;
}

const basicShapes = [
  { type: 'rectangle', label: 'Rectangle', icon: RectangleHorizontal, tone: 'bg-sky-500/15 text-sky-300' },
  { type: 'circle', label: 'Circle', icon: Circle, tone: 'bg-cyan-500/15 text-cyan-300' },
  { type: 'diamond', label: 'Diamond', icon: Diamond, tone: 'bg-violet-500/15 text-violet-300' },
  { type: 'square', label: 'Square', icon: Square, tone: 'bg-indigo-500/15 text-indigo-300' },
  { type: 'ellipse', label: 'Ellipse', icon: Ellipsis, tone: 'bg-blue-500/15 text-blue-300' },
  { type: 'parallelogram', label: 'Parallelogram', icon: AppWindow, tone: 'bg-emerald-500/15 text-emerald-300' },
  { type: 'triangle', label: 'Triangle', icon: Triangle, tone: 'bg-amber-500/15 text-amber-300' },
  { type: 'rounded', label: 'Rounded', icon: RectangleHorizontal, tone: 'bg-rose-500/15 text-rose-300' },
] satisfies ToolboxItem[];

const useCaseShapes = [
  { type: 'actor', label: 'Actor', icon: UserRound, tone: 'bg-fuchsia-500/15 text-fuchsia-300' },
  { type: 'usecase', label: 'Use Case', icon: Circle, tone: 'bg-teal-500/15 text-teal-300' },
  { type: 'systemboundary', label: 'System Boundary', icon: RectangleHorizontal, tone: 'bg-lime-500/15 text-lime-300' },
] satisfies ToolboxItem[];

const relationships = [
  { type: 'association', label: 'Association', icon: '-----' },
  { type: 'inheritance', label: 'Inheritance', icon: '---|>' },
  { type: 'realization', label: 'Realization', icon: '- -|>' },
  { type: 'composition', label: 'Composition', icon: '<>---' },
  { type: 'aggregation', label: 'Aggregation', icon: '< >--' },
  { type: 'dependency', label: 'Dependency', icon: '- - ->' },
];

export default function NodesMenu({ onToolboxChange }: NodesMenuProps) {
  const handleMenuClick = (toolbox: string) => {
    onToolboxChange?.(toolbox);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-primary/30 bg-card/70 hover:bg-primary/10">
          <Network className="w-4 h-4 mr-2" />
          Nodes
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 border-primary/20 bg-card/95 backdrop-blur-md">
        <DropdownMenuItem onClick={() => handleMenuClick('basic')} className="cursor-pointer focus:bg-primary/10">
          <Boxes className="mr-2 h-4 w-4 text-primary" /> Basic Shapes
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleMenuClick('usecase')} className="cursor-pointer focus:bg-primary/10">
          <UserRound className="mr-2 h-4 w-4 text-primary" /> Use Case
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleMenuClick('class')} className="cursor-pointer focus:bg-primary/10">
          <AppWindow className="mr-2 h-4 w-4 text-primary" /> Class Diagram
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleMenuClick('relationships')} className="cursor-pointer focus:bg-primary/10">
          <Link2 className="mr-2 h-4 w-4 text-primary" /> Relationships
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function NodesToolboxes({
  activeToolbox,
  onClose,
  onShapeSelect
}: {
  activeToolbox: string | null;
  onClose: () => void;
  onShapeSelect: (shape: string) => void
}) {
  const handleShapeClick = (shapeType: string) => {
    onShapeSelect(shapeType);
  };

  if (!activeToolbox) return null;

  const panelClassName =
    'absolute left-0 top-0 bottom-0 w-72 z-50 overflow-y-auto border-r border-primary/20 bg-gradient-to-b from-primary/10 via-card/95 to-card/95 shadow-2xl backdrop-blur-md';
  const headerClassName =
    'sticky top-0 border-b border-primary/20 bg-card/95 p-4 backdrop-blur-md flex items-center justify-between';

  const renderToolboxButton = (item: ToolboxItem) => {
    const Icon = item.icon;

    return (
      <button
        key={item.type}
        onClick={() => handleShapeClick(item.type)}
        className="group flex items-center gap-3 w-full rounded-xl border border-border/70 bg-card/70 p-3 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
      >
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${item.tone}`}>
          <Icon className="h-5 w-5" />
        </span>
        <span className="font-medium text-foreground transition-colors group-hover:text-primary">{item.label}</span>
      </button>
    );
  };

  return (
    <>
      {activeToolbox === 'basic' && (
        <div className={panelClassName}>
          <div className={headerClassName}>
            <h3 className="font-semibold text-foreground">Basic Shapes</h3>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 hover:bg-primary/10">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4 space-y-2">
            {basicShapes.map(renderToolboxButton)}
          </div>
        </div>
      )}

      {activeToolbox === 'usecase' && (
        <div className={panelClassName}>
          <div className={headerClassName}>
            <h3 className="font-semibold text-foreground">Use Case Shapes</h3>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 hover:bg-primary/10">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4 space-y-2">
            {useCaseShapes.map(renderToolboxButton)}
          </div>
        </div>
      )}

      {activeToolbox === 'class' && (
        <div className={panelClassName}>
          <div className={headerClassName}>
            <h3 className="font-semibold text-foreground">Class Diagram</h3>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 hover:bg-primary/10">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-4 space-y-4">
            <button
              onClick={() => handleShapeClick('class-diagram')}
              className="w-full cursor-pointer rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
            >
              <div className="w-full border-2 border-foreground text-[10px] bg-card shadow-sm">
                <div className="border-b-2 border-foreground bg-muted text-center font-semibold py-1">
                  Classname
                </div>
                <div className="border-b-2 border-foreground px-2 py-1">
                  + field: type
                </div>
                <div className="px-2 py-1">
                  + method(type): type
                </div>
              </div>
            </button>

            <button
              onClick={() => handleShapeClick('class-diagram')}
              className="w-full cursor-pointer rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
            >
              <div className="w-full border-2 border-foreground text-[10px] bg-card shadow-sm">
                <div className="border-b-2 border-foreground bg-muted text-center font-semibold py-1">
                  Classname
                </div>
                <div className="px-2 py-1 space-y-1">
                  + field: type<br />
                  + field: type<br />
                  + field: type
                </div>
              </div>
            </button>
          </div>
        </div>
      )}

      {activeToolbox === 'relationships' && (
        <div className={panelClassName}>
          <div className={headerClassName}>
            <h3 className="font-semibold text-foreground">Relationships</h3>
            <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0 hover:bg-primary/10">
              <X className="w-4 h-4" />
            </Button>
          </div>
          <p className="px-4 pb-1 pt-2 text-xs text-muted-foreground">Click to select, then click on canvas</p>
          <div className="p-4 space-y-2">
            {relationships.map((rel) => (
              <button
                key={rel.type}
                onClick={() => handleShapeClick(rel.type)}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-border/70 bg-card/70 p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10"
              >
                <span className="text-sm font-medium text-foreground">{rel.label}</span>
                <span className="flex items-center gap-2 text-primary">
                  <GitBranch className="h-4 w-4" />
                  <span className="font-mono text-xs">{rel.icon}</span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-70" />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
