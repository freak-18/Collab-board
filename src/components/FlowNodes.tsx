import { Handle, Position, type NodeProps } from '@xyflow/react';
import { Globe, Database, Shield, Send, Settings2, GitBranch, HardDrive } from 'lucide-react';

function NodeWrapper({ children, borderColor, glowColor }: { children: React.ReactNode; borderColor: string; glowColor: string }) {
  return (
    <div className={`rounded-lg border ${borderColor} bg-card p-4 min-w-[200px] shadow-lg ${glowColor} cursor-pointer transition-all hover:scale-[1.02]`}>
      {children}
    </div>
  );
}

export function RouteNode({ data }: NodeProps) {
  const d = data as { method: string; path: string };
  return (
    <NodeWrapper borderColor="border-node-route/30" glowColor="shadow-node-route/10">
      <Handle type="source" position={Position.Right} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <Globe className="w-4 h-4 text-node-route" />
        <span className="text-xs font-semibold uppercase tracking-wider text-node-route">Route</span>
      </div>
      <div className="font-mono text-sm text-foreground">
        <span className="text-node-route font-bold">{d.method}</span>{' '}
        <span className="text-muted-foreground">{d.path}</span>
      </div>
    </NodeWrapper>
  );
}

export function ModelNode({ data }: NodeProps) {
  const d = data as { name: string; fields: { name: string; type: string }[] };
  return (
    <NodeWrapper borderColor="border-node-model/30" glowColor="shadow-node-model/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <Handle type="source" position={Position.Right} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <Database className="w-4 h-4 text-node-model" />
        <span className="text-xs font-semibold uppercase tracking-wider text-node-model">Model</span>
      </div>
      <p className="font-semibold text-sm text-foreground mb-1">{d.name}</p>
      <div className="space-y-0.5">
        {(d.fields || []).map((f: { name: string; type: string }) => (
          <div key={f.name} className="flex items-center gap-2 text-xs">
            <span className="text-muted-foreground">{f.name}</span>
            <span className="text-node-model/60 font-mono">{f.type}</span>
          </div>
        ))}
      </div>
    </NodeWrapper>
  );
}

export function ValidationNode({ data }: NodeProps) {
  const d = data as { fields: string[]; rules?: string[] };
  const items = d.rules && d.rules.length > 0 ? d.rules : (d.fields || []).map(f => `${f} — required`);
  return (
    <NodeWrapper borderColor="border-node-validation/30" glowColor="shadow-node-validation/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <Handle type="source" position={Position.Right} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <Shield className="w-4 h-4 text-node-validation" />
        <span className="text-xs font-semibold uppercase tracking-wider text-node-validation">Validation</span>
      </div>
      <div className="space-y-0.5">
        {items.length > 0
          ? items.map((rule, i) => (
              <div key={i} className="text-xs text-muted-foreground flex items-start gap-1">
                <span className="text-node-validation mt-0.5 shrink-0">✓</span>
                <span className="font-mono leading-relaxed">{rule}</span>
              </div>
            ))
          : <div className="text-xs text-muted-foreground italic">No validation</div>
        }
      </div>
    </NodeWrapper>
  );
}

export function ResponseNode({ data }: NodeProps) {
  const d = data as { status: number; description?: string };
  const isSuccess = d.status >= 200 && d.status < 300;
  return (
    <NodeWrapper borderColor="border-node-response/30" glowColor="shadow-node-response/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <Send className="w-4 h-4 text-node-response" />
        <span className="text-xs font-semibold uppercase tracking-wider text-node-response">Response</span>
      </div>
      <div className="font-mono text-sm mb-1">
        <span className={`font-bold ${isSuccess ? 'text-node-response' : 'text-red-400'}`}>{d.status}</span>{' '}
        <span className="text-muted-foreground">JSON</span>
      </div>
      {d.description && (
        <p className="text-[10px] text-muted-foreground/70 font-mono leading-relaxed break-all">{d.description}</p>
      )}
    </NodeWrapper>
  );
}

export function ControllerNode({ data }: NodeProps) {
  const d = data as { name: string; description: string };
  return (
    <NodeWrapper borderColor="border-primary/30" glowColor="shadow-primary/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <Handle type="source" position={Position.Right} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <Settings2 className="w-4 h-4 text-primary" />
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">Controller</span>
      </div>
      <p className="font-semibold text-sm text-foreground">{d.name || 'Handler'}</p>
      {d.description && <p className="text-xs text-muted-foreground mt-1">{d.description}</p>}
    </NodeWrapper>
  );
}

export function ConditionNode({ data }: NodeProps) {
  const d = data as { condition: string };
  return (
    <NodeWrapper borderColor="border-warning/30" glowColor="shadow-warning/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <Handle type="source" position={Position.Right} className="node-handle" id="true" />
      <Handle type="source" position={Position.Bottom} className="node-handle" id="false" />
      <div className="flex items-center gap-2 mb-2">
        <GitBranch className="w-4 h-4 text-warning" />
        <span className="text-xs font-semibold uppercase tracking-wider text-warning">Condition</span>
      </div>
      <p className="font-mono text-xs text-muted-foreground">{d.condition || 'if (...)'}</p>
    </NodeWrapper>
  );
}

export function DbOperationNode({ data }: NodeProps) {
  const d = data as { operation: string; model: string };
  return (
    <NodeWrapper borderColor="border-info/30" glowColor="shadow-info/10">
      <Handle type="target" position={Position.Left} className="node-handle" />
      <Handle type="source" position={Position.Right} className="node-handle" />
      <div className="flex items-center gap-2 mb-2">
        <HardDrive className="w-4 h-4 text-info" />
        <span className="text-xs font-semibold uppercase tracking-wider text-info">DB Operation</span>
      </div>
      <div className="text-sm">
        <span className="text-info font-bold uppercase">{d.operation || 'READ'}</span>{' '}
        <span className="text-muted-foreground">{d.model || 'Model'}</span>
      </div>
    </NodeWrapper>
  );
}

export const customNodeTypes = {
  routeNode: RouteNode,
  modelNode: ModelNode,
  validationNode: ValidationNode,
  responseNode: ResponseNode,
  controllerNode: ControllerNode,
  conditionNode: ConditionNode,
  dbOperationNode: DbOperationNode,
};
