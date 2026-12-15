import React, { useCallback, useEffect, useState, useRef } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MarkerType,
  Panel,
  Handle,
  Position,
  ReactFlowProvider,
  useReactFlow,
  BaseEdge,
  getStraightPath,
} from 'reactflow';
import 'reactflow/dist/style.css';
import './flowboard.css';
import RectangleNode from './nodes/RectangleNode';
import CircleNode from './nodes/CircleNode';
import DiamondNode from './nodes/DiamondNode';
import SquareNode from './nodes/SquareNode';
import EllipseNode from './nodes/EllipseNode';
import ParallelogramNode from './nodes/ParallelogramNode';
import TriangleNode from './nodes/TriangleNode';
import RoundedRectangleNode from './nodes/RoundedRectangleNode';
import ActorNode from './nodes/ActorNode';
import UseCaseNode from './nodes/UseCaseNode';
import SystemBoundaryNode from './nodes/SystemBoundaryNode';
import ShapesToolbox from './toolboxes/ShapesToolbox';
import UMLToolbox from './toolboxes/UMLToolbox';
import ClassNode from './nodes/ClassNode';
import ClassDiagramToolbox from './toolboxes/ClassDiagramToolbox';
import RelationshipToolbox from './toolboxes/RelationshipToolbox';
import { TEMPLATES } from '@/lib/boardTypes';
import { useFlowSave } from '@/hooks/useFlowSave';

const CustomNode = ({ data, selected, id }) => {
  const [editing, setEditing] = React.useState(false);
  const [label, setLabel] = React.useState(data.label || '');
  const inputRef = React.useRef<HTMLTextAreaElement>(null);

  // Sync label if data.label changes externally (e.g. template load)
  React.useEffect(() => { setLabel(data.label || ''); }, [data.label]);

  const commitEdit = () => {
    setEditing(false);
    if (data.onLabelChange) data.onLabelChange(id, label);
  };

  const isImage = data.imageUrl;
  if (isImage) {
    return (
      <div style={{ position: 'relative', border: selected ? '3px solid #3B82F6' : '2px solid #222', borderRadius: '8px', overflow: 'hidden' }}>
        <Handle type="target" position={Position.Top} style={{ background: '#555' }} />
        <img src={data.imageUrl} alt={data.label} style={{ width: '200px', height: 'auto', display: 'block' }} />
        <Handle type="source" position={Position.Bottom} style={{ background: '#555' }} />
      </div>
    );
  }

  return (
    <div
      style={{ position: 'relative', ...data.style, border: selected ? '3px solid #3B82F6' : (data.style?.border || '2px solid #222') }}
      onDoubleClick={(e) => { e.stopPropagation(); setEditing(true); setTimeout(() => { inputRef.current?.focus(); inputRef.current?.select(); }, 0); }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#555' }} />
      {editing ? (
        <textarea
          ref={inputRef}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); commitEdit(); } if (e.key === 'Escape') { setLabel(data.label || ''); setEditing(false); } }}
          style={{
            background: 'transparent',
            border: 'none',
            outline: 'none',
            resize: 'none',
            width: '100%',
            color: 'inherit',
            fontSize: 'inherit',
            fontWeight: 'inherit',
            textAlign: 'center',
            fontFamily: 'inherit',
            whiteSpace: 'pre-line',
            minHeight: '1.5em',
          }}
          rows={Math.max(1, label.split('\n').length)}
        />
      ) : (
        <span style={{ whiteSpace: 'pre-line', display: 'block', cursor: 'text' }} title="Double-click to edit">
          {label || <span style={{ opacity: 0.4 }}>Double-click to edit</span>}
        </span>
      )}
      <Handle type="source" position={Position.Bottom} style={{ background: '#555' }} />
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
  rectangle: RectangleNode,
  circle: CircleNode,
  diamond: DiamondNode,
  square: SquareNode,
  ellipse: EllipseNode,
  parallelogram: ParallelogramNode,
  triangle: TriangleNode,
  rounded: RoundedRectangleNode,
  actor: ActorNode,
  usecase: UseCaseNode,
  systemboundary: SystemBoundaryNode,
  class: ClassNode,
};

const edgeTypes = {
  association: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} markerEnd="url(#association-arrow)" />;
  },
  inheritance: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} markerEnd="url(#triangle)" />;
  },
  realization: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} style={{ strokeDasharray: '5 5' }} markerEnd="url(#triangle)" />;
  },
  composition: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} markerStart="url(#diamond-filled)" />;
  },
  aggregation: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} markerStart="url(#diamond)" />;
  },
  dependency: (props) => {
    const [edgePath] = getStraightPath(props);
    return <BaseEdge {...props} path={edgePath} style={{ strokeDasharray: '5 5' }} markerEnd="url(#dependency-arrow)" />;
  },
};

const nodeConfigs = {
  rectangle: { label: 'Process', color: '#3B82F6', icon: '▭', borderRadius: '8px' },
  diamond: { label: 'Decision', color: '#F59E0B', icon: '◆', borderRadius: '8px' },
  circle: { label: 'Start/End', color: '#10B981', icon: '⚪', borderRadius: '50%' },
  arrow: { label: 'Connector', color: '#6B7280', icon: '→', borderRadius: '8px' },
  text: { label: 'Label', color: '#8B5CF6', icon: 'T', borderRadius: '4px' },
  sticky: { label: 'Note', color: '#FCD34D', icon: '📝', borderRadius: '4px' },
  image: { label: 'Upload', color: '#14B8A6', icon: '🖼️', borderRadius: '8px' },
  line: { label: 'Free Draw', color: '#EC4899', icon: '✏️', borderRadius: '8px' },
  umlClass: { label: 'UML Class', color: '#A78BFA', icon: '🏗️', borderRadius: '4px' },
};

const templates = [
  { id: 'flowchart', name: 'Flowchart', icon: '📊' },
  { id: 'uml', name: 'UML Diagram', icon: '🏗️' },
  { id: 'mindmap', name: 'Mind Map', icon: '🧠' },
  { id: 'swimlane', name: 'Swimlane', icon: '🏊' },
  { id: 'kanban', name: 'Kanban', icon: '📋' },
  { id: 'architecture', name: 'Architecture', icon: '🏛️' },
];

interface FlowChartInnerProps {
  socket?: any;
  roomId?: string;
  onShowNodes?: () => void;
  onShowTemplates?: () => void;
  fillToolActive?: boolean;
  fillColor?: string;
  onToggleShapes?: () => void;
  showNodesPanel?: boolean;
  showTemplatesPanel?: boolean;
  onToggleUML?: () => void;
  showUMLPanel?: boolean;
  showClassPanel?: boolean;
  onToggleClass?: () => void;
  showRelPanel?: boolean;
  onToggleRel?: () => void;
  boardId?: string;
  initialNodes?: any[];
  initialEdges?: any[];
  onReady?: () => void;
  onSaveStatus?: (status: 'idle' | 'saving' | 'saved') => void;
  onSummarize?: (nodes: any[], edges: any[]) => void;
}

function FlowChartInner({ socket, roomId, onShowNodes, showNodesPanel, onToggleUML, showUMLPanel, showClassPanel, onToggleClass, showRelPanel, onToggleRel, boardId, initialNodes = [], initialEdges = [], onReady, onSaveStatus, onSummarize }: FlowChartInnerProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [nodeId, setNodeId] = useState(1);
  const [selectedElements, setSelectedElements] = useState([]);
  const [showClassToolbox, setShowClassToolbox] = useState(false);
  const [showRelationshipToolbox, setShowRelationshipToolbox] = useState(false);
  const [currentEdgeType, setCurrentEdgeType] = useState('default');
  const [currentRelation, setCurrentRelation] = useState(null);
  const fileInputRef = React.useRef(null);
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();

  // Auto-save flow nodes/edges to server
  const { enableSave } = useFlowSave(boardId || 'default', nodes, edges, 'Flowchart Board', onSaveStatus);

  // Signal ready after first render so saving is enabled
  useEffect(() => { onReady?.(); enableSave(); }, []);

  // Helper: attach onLabelChange to a node's data
  const withLabelChange = useCallback((node: any) => ({
    ...node,
    data: {
      ...node.data,
      onLabelChange: (id: string, newLabel: string) => {
        setNodes((nds) => nds.map(n => n.id === id ? { ...n, data: { ...n.data, label: newLabel } } : n));
      },
    },
  }), [setNodes]);

  const isReceivingRef = useRef(false);

  useEffect(() => {
    if (!socket) return;

    const onNodesUpdate = (updatedNodes: any[]) => {
      isReceivingRef.current = true;
      setNodes(updatedNodes.map(withLabelChange));
      setTimeout(() => { isReceivingRef.current = false; }, 0);
    };
    const onEdgesUpdate = (updatedEdges: any[]) => {
      isReceivingRef.current = true;
      setEdges(updatedEdges);
      setTimeout(() => { isReceivingRef.current = false; }, 0);
    };
    const onNodeAdded = (node: any) => {
      isReceivingRef.current = true;
      setNodes((nds) => [...nds, withLabelChange(node)]);
      setTimeout(() => { isReceivingRef.current = false; }, 0);
    };
    const onBoardCleared = () => {
      setNodes([]);
      setEdges([]);
    };

    socket.on('flow-nodes-update', onNodesUpdate);
    socket.on('flow-edges-update', onEdgesUpdate);
    socket.on('flow-node-added', onNodeAdded);
    socket.on('board-cleared', onBoardCleared);

    return () => {
      socket.off('flow-nodes-update', onNodesUpdate);
      socket.off('flow-edges-update', onEdgesUpdate);
      socket.off('flow-node-added', onNodeAdded);
      socket.off('board-cleared', onBoardCleared);
    };
  }, [socket, setNodes, setEdges, withLabelChange]);

  const onConnect = useCallback(
    (params) => {
      const newEdge = {
        ...params,
        type: currentRelation || 'association',
        label: currentRelation || 'association',
      };
      setEdges((eds) => {
        const updated = [...eds, newEdge];
        socket?.emit('flow-edges-update', { boardId: boardId || 'default', edges: updated });
        return updated;
      });
      setCurrentRelation(null);
    },
    [setEdges, currentRelation, socket]
  );

  const onSelectionChange = useCallback(
    ({ nodes: selectedNodes, edges: selectedEdges }) => {
      setSelectedElements([...selectedNodes, ...selectedEdges]);
    },
    []
  );

  const applyRelationToSelection = useCallback(
    (relationType) => {
      const selectedEdgeIds = selectedElements
        .filter((el) => el.source && el.target)
        .map((el) => el.id);

      if (selectedEdgeIds.length > 0) {
        setEdges((eds) =>
          eds.map((edge) =>
            selectedEdgeIds.includes(edge.id)
              ? { ...edge, type: relationType, label: relationType }
              : edge
          )
        );
        return;
      }

      setCurrentRelation(relationType);
    },
    [selectedElements, setEdges]
  );

  const deleteSelected = useCallback(() => {
    const selectedNodeIds = selectedElements.filter(el => el.id && !el.source).map(el => el.id);
    const selectedEdgeIds = selectedElements.filter(el => el.source).map(el => el.id);
    
    if (selectedNodeIds.length > 0) {
      setNodes((nds) => nds.filter((node) => !selectedNodeIds.includes(node.id)));
    }
    if (selectedEdgeIds.length > 0) {
      setEdges((eds) => eds.filter((edge) => !selectedEdgeIds.includes(edge.id)));
    }
    setSelectedElements([]);
  }, [selectedElements, setNodes, setEdges]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedElements.length > 0) {
        event.preventDefault();
        deleteSelected();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElements, deleteSelected]);

  const onNodesChangeHandler = useCallback(
    (changes) => {
      onNodesChange(changes);
      if (!socket || isReceivingRef.current) return;
      setNodes(nds => {
        const serializable = nds.map(n => ({ ...n, data: { ...n.data, onLabelChange: undefined } }));
        socket.emit('flow-nodes-update', { boardId: boardId || 'default', nodes: serializable });
        return nds;
      });
    },
    [onNodesChange, socket, setNodes, boardId]
  );

  const onEdgesChangeHandler = useCallback(
    (changes) => {
      onEdgesChange(changes);
      if (!socket || isReceivingRef.current) return;
      setEdges(eds => {
        socket.emit('flow-edges-update', { boardId: boardId || 'default', edges: eds });
        return eds;
      });
    },
    [onEdgesChange, socket, setEdges, boardId]
  );

  const addNode = useCallback(
    (type) => {
      if (type === 'image') {
        fileInputRef.current?.click();
        return;
      }
      
      const nodeConfig = nodeConfigs[type];
      const newNode = {
        id: `node-${nodeId}`,
        type: 'custom',
        position: { x: Math.random() * 400 + 200, y: Math.random() * 300 + 100 },
        data: { 
          label: `${nodeConfig.label} ${nodeId}`,
          style: {
            background: nodeConfig.color,
            color: type === 'sticky' ? '#000' : '#fff',
            border: '2px solid #222',
            borderRadius: nodeConfig.borderRadius,
            padding: type === 'circle' ? '20px' : '12px 20px',
            fontSize: '14px',
            fontWeight: '500',
            minWidth: type === 'circle' ? '80px' : '120px',
            minHeight: type === 'circle' ? '80px' : 'auto',
            textAlign: 'center',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }
        },
      };
      setNodes((nds) => [...nds, withLabelChange(newNode)]);
      socket?.emit('flow-add-node', { roomId, node: newNode });
      setNodeId((id) => id + 1);
    },
    [nodeId, socket, roomId, setNodes]
  );

  const handleImageUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageUrl = event.target?.result;
        const newNode = {
          id: `node-${nodeId}`,
          type: 'custom',
          position: { x: Math.random() * 400 + 200, y: Math.random() * 300 + 100 },
          data: { 
            label: file.name,
            imageUrl: imageUrl,
          }
        };
        setNodes((nds) => [...nds, newNode]);
        socket?.emit('flow-add-node', { roomId, node: newNode });
        setNodeId((id) => id + 1);
      };
      reader.readAsDataURL(file);
      e.target.value = '';
    },
    [nodeId, socket, roomId, setNodes]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const relation = event.dataTransfer.getData('uml-relation');
      if (relation) {
        applyRelationToSelection(relation);
        return;
      }

      const reactFlowBounds = event.currentTarget.getBoundingClientRect();
      const rawData = event.dataTransfer.getData('application/reactflow');
      if (!rawData) return;

      // Try to parse as JSON (for class templates)
      let template;
      try {
        template = JSON.parse(rawData);
      } catch {
        // If not JSON, treat as simple string type
        template = { type: rawData, data: {} };
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      // Handle class node with template data
      if (template.type === 'class') {
        const newNode = {
          id: `class-${Date.now()}`,
          type: 'class',
          position,
          data: template.data || {
            className: 'NewClass',
            attributes: ['+ attribute'],
            methods: ['+ method()'],
          },
          style: {
            width: 240,
            height: 160,
          },
        };
        setNodes((nds) => nds.concat(newNode));
        setNodeId((id) => id + 1);
        return;
      }

      const sizeMap = {
        rectangle: { width: 150, height: 80 },
        circle: { width: 120, height: 120 },
        diamond: { width: 120, height: 120 },
        square: { width: 120, height: 120 },
        ellipse: { width: 160, height: 100 },
        parallelogram: { width: 150, height: 80 },
        triangle: { width: 120, height: 120 },
        rounded: { width: 150, height: 80 },
        actor: { width: 100, height: 140 },
        usecase: { width: 180, height: 100 },
        systemboundary: { width: 400, height: 300 },
      };

      // Check if dropped inside a system boundary
      let parentNode = undefined;
      let adjustedPosition = position;
      
      if (template.type !== 'systemboundary') {
        const boundary = nodes.find(n => {
          if (n.type !== 'systemboundary') return false;
          
          const bx = n.position.x;
          const by = n.position.y;
          const bw = n.style?.width || 400;
          const bh = n.style?.height || 300;
          
          return position.x >= bx && position.x <= bx + bw &&
                 position.y >= by && position.y <= by + bh;
        });
        
        if (boundary) {
          parentNode = boundary.id;
          adjustedPosition = {
            x: position.x - boundary.position.x,
            y: position.y - boundary.position.y,
          };
        }
      }

      const newNode = {
        id: `${template.type}-${nodeId}`,
        type: template.type,
        position: adjustedPosition,
        data: { 
          id: `${template.type}-${nodeId}`,
          label: template.type.charAt(0).toUpperCase() + template.type.slice(1),
        },
        style: sizeMap[template.type] || { width: 150, height: 80 },
        zIndex: template.type === 'systemboundary' ? -1 : undefined,
        ...(parentNode && { parentNode, extent: 'parent' }),
      };

      setNodes((nds) => {
        const updated = nds.concat(withLabelChange(newNode));
        socket?.emit('flow-nodes-update', { boardId: boardId || 'default', nodes: updated.map(n => ({ ...n, data: { ...n.data, onLabelChange: undefined } })) });
        return updated;
      });
      setNodeId((id) => id + 1);
    },
    [screenToFlowPosition, nodeId, setNodes, nodes, applyRelationToSelection, socket, withLabelChange]
  );

  useEffect(() => {
    const onRelationshipSelected = (event) => {
      const relationType = event?.detail?.relationType;
      if (!relationType) return;
      applyRelationToSelection(relationType);
    };

    window.addEventListener('flowboard:relationship-selected', onRelationshipSelected);
    return () => window.removeEventListener('flowboard:relationship-selected', onRelationshipSelected);
  }, [applyRelationToSelection]);

  const loadTemplate = useCallback(
    (templateId) => {
      let templateNodes = [];
      let templateEdges = [];

      switch (templateId) {
        case 'flowchart':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 250, y: 50 }, data: { label: 'Start', style: { background: '#10B981', color: '#fff', borderRadius: '50%', padding: '20px', minWidth: '80px', minHeight: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' } } },
            { id: '2', type: 'custom', position: { x: 250, y: 180 }, data: { label: 'Process 1', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '3', type: 'custom', position: { x: 250, y: 280 }, data: { label: 'Decision?', style: { background: '#F59E0B', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '4', type: 'custom', position: { x: 100, y: 380 }, data: { label: 'Yes Path', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '5', type: 'custom', position: { x: 400, y: 380 }, data: { label: 'No Path', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '6', type: 'custom', position: { x: 250, y: 480 }, data: { label: 'End', style: { background: '#10B981', color: '#fff', borderRadius: '50%', padding: '20px', minWidth: '80px', minHeight: '80px', display: 'flex', alignItems: 'center', justifyContent: 'center' } } },
          ];
          templateEdges = [
            { id: 'e1-2', source: '1', target: '2', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e2-3', source: '2', target: '3', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e3-4', source: '3', target: '4', label: 'Yes', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e3-5', source: '3', target: '5', label: 'No', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e4-6', source: '4', target: '6', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e5-6', source: '5', target: '6', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
          ];
          break;
        case 'mindmap':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 300, y: 200 }, data: { label: 'Central Idea', style: { background: '#8B5CF6', color: '#fff', borderRadius: '50%', padding: '20px', minWidth: '120px', minHeight: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' } } },
            { id: '2', type: 'custom', position: { x: 100, y: 100 }, data: { label: 'Branch 1', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '3', type: 'custom', position: { x: 500, y: 100 }, data: { label: 'Branch 2', style: { background: '#10B981', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '4', type: 'custom', position: { x: 100, y: 300 }, data: { label: 'Branch 3', style: { background: '#F59E0B', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '5', type: 'custom', position: { x: 500, y: 300 }, data: { label: 'Branch 4', style: { background: '#EC4899', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
          ];
          templateEdges = [
            { id: 'e1-2', source: '1', target: '2', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e1-3', source: '1', target: '3', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e1-4', source: '1', target: '4', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e1-5', source: '1', target: '5', type: 'smoothstep', markerEnd: { type: MarkerType.ArrowClosed } },
          ];
          break;
        case 'kanban':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 50, y: 50 }, data: { label: 'To Do', style: { background: '#EF4444', color: '#fff', borderRadius: '8px', padding: '15px 30px', minWidth: '150px' } } },
            { id: '2', type: 'custom', position: { x: 250, y: 50 }, data: { label: 'In Progress', style: { background: '#F59E0B', color: '#fff', borderRadius: '8px', padding: '15px 30px', minWidth: '150px' } } },
            { id: '3', type: 'custom', position: { x: 450, y: 50 }, data: { label: 'Done', style: { background: '#10B981', color: '#fff', borderRadius: '8px', padding: '15px 30px', minWidth: '150px' } } },
            { id: '4', type: 'custom', position: { x: 50, y: 150 }, data: { label: 'Task 1', style: { background: '#FCD34D', color: '#000', border: '2px solid #222', borderRadius: '4px', padding: '12px 20px', minWidth: '150px' } } },
            { id: '5', type: 'custom', position: { x: 250, y: 150 }, data: { label: 'Task 2', style: { background: '#FCD34D', color: '#000', border: '2px solid #222', borderRadius: '4px', padding: '12px 20px', minWidth: '150px' } } },
          ];
          templateEdges = [];
          break;
        case 'architecture':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 250, y: 50 }, data: { label: 'Frontend', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '15px 25px' } } },
            { id: '2', type: 'custom', position: { x: 250, y: 150 }, data: { label: 'API Gateway', style: { background: '#8B5CF6', color: '#fff', borderRadius: '8px', padding: '15px 25px' } } },
            { id: '3', type: 'custom', position: { x: 100, y: 250 }, data: { label: 'Service 1', style: { background: '#10B981', color: '#fff', borderRadius: '8px', padding: '15px 25px' } } },
            { id: '4', type: 'custom', position: { x: 400, y: 250 }, data: { label: 'Service 2', style: { background: '#10B981', color: '#fff', borderRadius: '8px', padding: '15px 25px' } } },
            { id: '5', type: 'custom', position: { x: 250, y: 350 }, data: { label: 'Database', style: { background: '#EC4899', color: '#fff', borderRadius: '8px', padding: '15px 25px' } } },
          ];
          templateEdges = [
            { id: 'e1-2', source: '1', target: '2', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e2-3', source: '2', target: '3', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e2-4', source: '2', target: '4', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e3-5', source: '3', target: '5', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
            { id: 'e4-5', source: '4', target: '5', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
          ];
          break;
        case 'uml':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 200, y: 50 }, data: { label: 'User\n---\n+login()\n+logout()', style: { background: '#A78BFA', color: '#fff', borderRadius: '4px', padding: '15px', minWidth: '150px', whiteSpace: 'pre-line', textAlign: 'left' } } },
            { id: '2', type: 'custom', position: { x: 200, y: 200 }, data: { label: 'Account\n---\n+balance\n+deposit()', style: { background: '#A78BFA', color: '#fff', borderRadius: '4px', padding: '15px', minWidth: '150px', whiteSpace: 'pre-line', textAlign: 'left' } } },
          ];
          templateEdges = [
            { id: 'e1-2', source: '1', target: '2', label: 'has', markerEnd: { type: MarkerType.ArrowClosed } },
          ];
          break;
        case 'swimlane':
          templateNodes = [
            { id: '1', type: 'custom', position: { x: 50, y: 50 }, data: { label: 'Customer', style: { background: '#6B7280', color: '#fff', borderRadius: '8px', padding: '10px 40px', minWidth: '200px' } } },
            { id: '2', type: 'custom', position: { x: 50, y: 150 }, data: { label: 'Support', style: { background: '#6B7280', color: '#fff', borderRadius: '8px', padding: '10px 40px', minWidth: '200px' } } },
            { id: '3', type: 'custom', position: { x: 300, y: 50 }, data: { label: 'Submit Request', style: { background: '#3B82F6', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
            { id: '4', type: 'custom', position: { x: 300, y: 150 }, data: { label: 'Process Request', style: { background: '#10B981', color: '#fff', borderRadius: '8px', padding: '12px 20px' } } },
          ];
          templateEdges = [
            { id: 'e3-4', source: '3', target: '4', animated: true, markerEnd: { type: MarkerType.ArrowClosed } },
          ];
          break;
      }

      setNodes(templateNodes.map(withLabelChange));
      setEdges(templateEdges);
    },
    [setNodes, setEdges, withLabelChange]
  );

  useEffect(() => {
    const onLoadTemplate = (e: any) => loadTemplate(e.detail?.templateId);
    window.addEventListener('flowboard:load-template', onLoadTemplate);
    return () => window.removeEventListener('flowboard:load-template', onLoadTemplate);
  }, [loadTemplate]);

  useEffect(() => {
    const onLoadBoardTemplate = (e: any) => {
      const tpl = TEMPLATES.find((t: any) => t.id === e.detail?.templateId);
      if (!tpl) return;

      const colorMap: Record<string, string> = {
        '#34d399': '#10B981', '#60a5fa': '#3B82F6', '#a78bfa': '#8B5CF6',
        '#fbbf24': '#F59E0B', '#f472b6': '#EC4899', '#f87171': '#EF4444',
      };

      const typeMap: Record<string, string> = {
        'class-diagram': 'custom', 'database-icon': 'custom', 'server-icon': 'custom',
        'interface-box': 'custom', 'api-icon': 'custom',
        'rectangle': 'custom', 'circle': 'custom', 'diamond': 'custom', 'text': 'custom',
      };

      const shapeStyle = (el: any) => {
        const bg = colorMap[el.color] || el.color;
        const isCircle = el.type === 'circle';
        const isDiamond = el.type === 'diamond';
        return {
          background: bg,
          color: ['#fbbf24', '#34d399'].includes(el.color) ? '#000' : '#fff',
          borderRadius: isCircle ? '50%' : isDiamond ? '4px' : '8px',
          padding: isCircle ? '20px' : '12px 20px',
          minWidth: isCircle ? '80px' : '120px',
          minHeight: isCircle ? '80px' : 'auto',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center' as const,
          fontSize: '12px',
          whiteSpace: 'pre-line' as const,
          border: '2px solid rgba(0,0,0,0.2)',
          fontWeight: el.style?.fontWeight || '500',
        };
      };

      const newNodes = tpl.state.elements.map((el: any) => ({
        id: el.id,
        type: typeMap[el.type] || 'custom',
        position: { x: el.x, y: el.y },
        data: { label: el.content, style: shapeStyle(el) },
        style: { width: el.width, height: el.height },
      }));

      const newEdges = tpl.state.connections.map((c: any) => ({
        id: c.id,
        source: c.sourceId,
        target: c.targetId,
        label: c.label || '',
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed },
      }));

      setNodes(newNodes.map(withLabelChange));
      setEdges(newEdges);
    };
    window.addEventListener('flowboard:load-board-template', onLoadBoardTemplate);
    return () => window.removeEventListener('flowboard:load-board-template', onLoadBoardTemplate);
  }, [setNodes, setEdges, withLabelChange]);

  return (
    <div ref={reactFlowWrapper} className="absolute inset-0 w-full h-full" style={{ zIndex: 1 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        style={{ display: 'none' }}
      />
      <ReactFlow
        onDrop={onDrop}
        onDragOver={onDragOver}
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChangeHandler}
        onEdgesChange={onEdgesChangeHandler}
        onConnect={onConnect}
        onSelectionChange={onSelectionChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        connectionMode="loose"
        connectOnClick={false}
        fitView
        style={{ width: '100%', height: '100%' }}
        minZoom={0.2}
        maxZoom={4}
        nodesDraggable={true}
        nodesConnectable={true}
        elementsSelectable={true}
        selectNodesOnDrag={false}
        panOnDrag={[1, 2]}
        selectionOnDrag={true}
        multiSelectionKeyCode="Shift"
        deleteKeyCode="Delete"
        defaultEdgeOptions={{
          animated: true,
          style: { strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed }
        }}
      >
        <Controls />
        <MiniMap 
          nodeColor={(node) => {
            // Check if node is inside a system boundary
            const systemBoundaries = nodes.filter(n => n.type === 'systemboundary');
            const isInsideBoundary = systemBoundaries.some(boundary => {
              if (node.id === boundary.id) return false; // Don't color the boundary itself
              
              const boundaryX = boundary.position.x;
              const boundaryY = boundary.position.y;
              const boundaryWidth = boundary.style?.width || 400;
              const boundaryHeight = boundary.style?.height || 300;
              
              const nodeX = node.position.x;
              const nodeY = node.position.y;
              
              return nodeX >= boundaryX && 
                     nodeX <= boundaryX + boundaryWidth &&
                     nodeY >= boundaryY && 
                     nodeY <= boundaryY + boundaryHeight;
            });
            
            if (isInsideBoundary) return '#FF8C00'; // Orange for nodes inside boundary
            return node.data?.style?.background || '#3B82F6';
          }}
          nodeStrokeWidth={3}
          zoomable
          pannable
          style={{
            backgroundColor: 'hsl(var(--card))',
            border: '2px solid hsl(var(--border))',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
          }}
          maskColor="rgba(0, 0, 0, 0.35)"
        />
        <Background variant="dots" gap={12} size={1} />
        
        <Panel position="top-right" className="rounded-lg border border-primary/20 bg-card/95 p-2 text-foreground shadow-xl backdrop-blur-md" style={{ zIndex: 10 }}>
        {showNodesPanel && (
          <div className="mb-2">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-semibold">Nodes</h4>
              <button
                onClick={onShowNodes}
                className="rounded p-1 text-muted-foreground hover:bg-primary/10 hover:text-foreground"
                title="Close"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
              {Object.entries(nodeConfigs).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => addNode(key)}
                  className="px-3 py-2 text-white rounded hover:opacity-90 text-sm font-medium flex items-center gap-2"
                  style={{ backgroundColor: config.color }}
                >
                  <span>{config.icon}</span>
                  <span>{config.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

          {selectedElements.length > 0 && (
            <button
              onClick={deleteSelected}
              className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm font-medium flex items-center gap-1"
              title="Delete selected (or press Delete key)"
            >
              🗑️ Delete ({selectedElements.length})
            </button>
          )}
          {onSummarize && (
            <button
              onClick={() => onSummarize(nodes, edges)}
              className="mt-1 px-3 py-2 w-full rounded text-sm font-medium flex items-center gap-1.5 border border-violet-500/40 text-violet-400 hover:bg-violet-500/10 transition-colors"
              title="Summarize diagram and generate Frontend Builder prompt"
            >
              ✦ Summarize
            </button>
          )}
        </Panel>
      </ReactFlow>

      <ShapesToolbox isVisible={!!showNodesPanel} onClose={() => onShowNodes?.()} />
      <UMLToolbox isVisible={!!showUMLPanel} onClose={() => onToggleUML?.()} />

      {showClassPanel && (
        <div className="absolute left-0 top-0 bottom-0 w-64 z-50 overflow-y-auto">
          <ClassDiagramToolbox onClose={() => onToggleClass?.()} />
        </div>
      )}

      {showRelPanel && (
        <div className="absolute left-0 top-0 bottom-0 w-64 z-50 overflow-y-auto">
          <RelationshipToolbox onClose={() => onToggleRel?.()} />
        </div>
      )}

      <svg style={{ height: 0 }}>
        <defs>
          <marker id="association-arrow" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto">
            <path
              d="M0,0 L10,5 L0,10 Z"
              fill="black"
              stroke="hsl(var(--border))"
              strokeWidth="1"
            />
          </marker>

          <marker id="dependency-arrow" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto">
            <path
              d="M0,0 L10,5 L0,10 Z"
              fill="black"
              stroke="hsl(var(--border))"
              strokeWidth="1"
            />
          </marker>

          <marker id="triangle" markerWidth="10" markerHeight="10" refX="10" refY="5">
            <path d="M0,0 L10,5 L0,10 Z" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" />
          </marker>

          <marker id="diamond" markerWidth="12" markerHeight="12" refX="6" refY="6">
            <polygon points="6,0 12,6 6,12 0,6" fill="hsl(var(--card))" stroke="hsl(var(--foreground))" />
          </marker>

          <marker id="diamond-filled" markerWidth="12" markerHeight="12" refX="6" refY="6">
            <polygon points="6,0 12,6 6,12 0,6" fill="hsl(var(--foreground))" />
          </marker>
        </defs>
      </svg>
    </div>
  );
}

function FlowChart(props: FlowChartInnerProps) {
  return (
    <ReactFlowProvider>
      <FlowChartInner {...props} />
    </ReactFlowProvider>
  );
}

export default function FlowCanvas(props: FlowChartInnerProps) {
  return <FlowChart key={props.boardId ?? 'default'} {...props} />;
}

