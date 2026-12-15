import { useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { customNodeTypes } from './FlowNodes';
import { useAppStore } from '@/store/useAppStore';
import { Workflow } from 'lucide-react';

interface BackendBuilderProps {
  initialNodes: Node[];
  initialEdges: Edge[];
}

export default function BackendBuilder({ initialNodes, initialEdges }: BackendBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const setSelectedNodeId = useAppStore((s) => s.setSelectedNodeId);
  const storeNodes = useAppStore((s) => s.nodes);
  const storeEdges = useAppStore((s) => s.edges);

  useEffect(() => { if (storeNodes.length > 0) setNodes(storeNodes); }, [storeNodes]);
  useEffect(() => { if (storeEdges.length > 0) setEdges(storeEdges); }, [storeEdges]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
  }, [setSelectedNodeId]);

  const displayNodes = nodes.length > 0 ? nodes : storeNodes;
  const displayEdges = edges.length > 0 ? edges : storeEdges;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center px-4 py-3 border-b border-border bg-card">
        <Workflow className="w-4 h-4 text-primary mr-2" />
        <h2 className="text-sm font-semibold text-foreground">Visual Backend Builder</h2>
        <span className="ml-auto text-[10px] text-muted-foreground uppercase tracking-wider">
          {displayNodes.length} nodes • Click to edit • Drag to rearrange
        </span>
      </div>
      <div className="flex-1">
        <ReactFlow
          nodes={displayNodes}
          edges={displayEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={onNodeClick}
          nodeTypes={customNodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="hsl(228 10% 20%)" />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
}
