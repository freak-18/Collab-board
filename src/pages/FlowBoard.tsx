import { useState, useCallback, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import FlowCanvas from '@/components/flowboard/FlowCanvas';
import BoardSummaryPanel from '@/components/board/BoardSummaryPanel';
import { summarizeBoard, type BoardSummary } from '@/lib/summarizeBoard';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Pencil, GitBranch, ArrowLeft, Layers, Users,
  LayoutTemplate, Shapes, Network, BookOpen, Trash2,
  ZoomIn, ZoomOut, Download, Undo2, Redo2, MessageCircle
} from 'lucide-react';
import UserMenu from '@/components/UserMenu';
import { motion, AnimatePresence } from 'framer-motion';
import { TEMPLATES } from '@/lib/boardTypes';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useRealtimeBoard } from '@/hooks/useRealtimeBoard';
import ConnectionBanner from '@/components/ConnectionBanner';
import CollabChat from '@/components/board/CollabChat';
import { useAuth } from '@/contexts/LocalAuthContext';
import CubeLogo from '@/components/CubeLogo';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const FLOW_TEMPLATES = [
  {
    id: 'flowchart', name: 'Flowchart', category: 'Process',
    description: 'Standard process flow with start, process, decision and end nodes',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <circle cx="150" cy="25" r="20" fill="#34d399" />
        <text x="150" y="30" textAnchor="middle" fill="#000" fontSize="10" fontWeight="bold">Start</text>
        <rect x="110" y="65" width="80" height="35" fill="#60a5fa" rx="4" />
        <text x="150" y="87" textAnchor="middle" fill="#fff" fontSize="10">Process</text>
        <polygon points="150,115 195,140 150,165 105,140" fill="#fbbf24" />
        <text x="150" y="144" textAnchor="middle" fill="#000" fontSize="9">Decision?</text>
        <circle cx="150" cy="185" r="15" fill="#f87171" />
        <text x="150" y="189" textAnchor="middle" fill="#fff" fontSize="9">End</text>
        <line x1="150" y1="45" x2="150" y2="65" stroke="#666" strokeWidth="1.5" markerEnd="url(#a1)" />
        <line x1="150" y1="100" x2="150" y2="115" stroke="#666" strokeWidth="1.5" markerEnd="url(#a1)" />
        <line x1="150" y1="165" x2="150" y2="170" stroke="#666" strokeWidth="1.5" markerEnd="url(#a1)" />
        <defs><marker id="a1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
      </svg>
    ),
  },
  {
    id: 'architecture', name: 'System Architecture', category: 'Architecture',
    description: 'Frontend → API Gateway → Backend → Database architecture',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect x="20" y="80" width="70" height="40" fill="#34d399" rx="4" />
        <text x="55" y="105" textAnchor="middle" fill="#000" fontSize="9">Frontend</text>
        <rect x="115" y="80" width="70" height="40" fill="#8b5cf6" rx="4" />
        <text x="150" y="105" textAnchor="middle" fill="#fff" fontSize="9">API Gateway</text>
        <rect x="210" y="80" width="70" height="40" fill="#60a5fa" rx="4" />
        <text x="245" y="105" textAnchor="middle" fill="#fff" fontSize="9">Backend</text>
        <rect x="115" y="155" width="70" height="35" fill="#fbbf24" rx="4" />
        <text x="150" y="177" textAnchor="middle" fill="#000" fontSize="9">Database</text>
        <line x1="90" y1="100" x2="115" y2="100" stroke="#666" strokeWidth="1.5" markerEnd="url(#a2)" />
        <line x1="185" y1="100" x2="210" y2="100" stroke="#666" strokeWidth="1.5" markerEnd="url(#a2)" />
        <line x1="245" y1="120" x2="185" y2="155" stroke="#666" strokeWidth="1.5" markerEnd="url(#a2)" />
        <defs><marker id="a2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
      </svg>
    ),
  },
  {
    id: 'uml', name: 'UML Class Diagram', category: 'Design',
    description: 'Object-oriented class diagram with relationships',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect x="30" y="30" width="100" height="70" fill="#a78bfa" rx="2" />
        <line x1="30" y1="50" x2="130" y2="50" stroke="#fff" strokeWidth="1" />
        <text x="80" y="45" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">User</text>
        <text x="80" y="65" textAnchor="middle" fill="#fff" fontSize="8">+id: UUID</text>
        <text x="80" y="78" textAnchor="middle" fill="#fff" fontSize="8">+email: String</text>
        <text x="80" y="91" textAnchor="middle" fill="#fff" fontSize="8">+login()</text>
        <rect x="170" y="30" width="100" height="70" fill="#a78bfa" rx="2" />
        <line x1="170" y1="50" x2="270" y2="50" stroke="#fff" strokeWidth="1" />
        <text x="220" y="45" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold">Post</text>
        <text x="220" y="65" textAnchor="middle" fill="#fff" fontSize="8">+id: UUID</text>
        <text x="220" y="78" textAnchor="middle" fill="#fff" fontSize="8">+title: String</text>
        <text x="220" y="91" textAnchor="middle" fill="#fff" fontSize="8">+publish()</text>
        <line x1="130" y1="65" x2="170" y2="65" stroke="#fff" strokeWidth="1.5" markerEnd="url(#a3)" />
        <text x="150" y="60" textAnchor="middle" fill="#ccc" fontSize="8">1:N</text>
        <defs><marker id="a3" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#fff" /></marker></defs>
      </svg>
    ),
  },
  {
    id: 'mindmap', name: 'Mind Map', category: 'Planning',
    description: 'Central idea with branching topics for brainstorming',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <circle cx="150" cy="100" r="30" fill="#8b5cf6" />
        <text x="150" y="104" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">Central</text>
        <rect x="20" y="30" width="60" height="25" fill="#3b82f6" rx="4" />
        <text x="50" y="47" textAnchor="middle" fill="#fff" fontSize="8">Branch 1</text>
        <rect x="220" y="30" width="60" height="25" fill="#10b981" rx="4" />
        <text x="250" y="47" textAnchor="middle" fill="#fff" fontSize="8">Branch 2</text>
        <rect x="20" y="145" width="60" height="25" fill="#f59e0b" rx="4" />
        <text x="50" y="162" textAnchor="middle" fill="#fff" fontSize="8">Branch 3</text>
        <rect x="220" y="145" width="60" height="25" fill="#ec4899" rx="4" />
        <text x="250" y="162" textAnchor="middle" fill="#fff" fontSize="8">Branch 4</text>
        <line x1="122" y1="82" x2="80" y2="55" stroke="#666" strokeWidth="1.5" />
        <line x1="178" y1="82" x2="220" y2="55" stroke="#666" strokeWidth="1.5" />
        <line x1="122" y1="118" x2="80" y2="145" stroke="#666" strokeWidth="1.5" />
        <line x1="178" y1="118" x2="220" y2="145" stroke="#666" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'kanban', name: 'Kanban Board', category: 'Agile',
    description: 'To Do → In Progress → Done task management board',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect x="10" y="10" width="85" height="180" fill="#f87171" rx="4" opacity="0.3" />
        <text x="52" y="30" textAnchor="middle" fill="#f87171" fontSize="10" fontWeight="bold">To Do</text>
        <rect x="20" y="40" width="65" height="30" fill="#fbbf24" rx="3" />
        <rect x="20" y="78" width="65" height="30" fill="#fbbf24" rx="3" />
        <rect x="107" y="10" width="85" height="180" fill="#fbbf24" rx="4" opacity="0.3" />
        <text x="149" y="30" textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold">In Progress</text>
        <rect x="117" y="40" width="65" height="30" fill="#60a5fa" rx="3" />
        <rect x="205" y="10" width="85" height="180" fill="#34d399" rx="4" opacity="0.3" />
        <text x="247" y="30" textAnchor="middle" fill="#34d399" fontSize="10" fontWeight="bold">Done</text>
        <rect x="215" y="40" width="65" height="30" fill="#34d399" rx="3" />
        <rect x="215" y="78" width="65" height="30" fill="#34d399" rx="3" />
      </svg>
    ),
  },
  {
    id: 'swimlane', name: 'Swimlane', category: 'Process',
    description: 'Multi-actor process flow with lanes per role',
    preview: (
      <svg viewBox="0 0 300 200" className="w-full h-full">
        <rect x="10" y="10" width="280" height="55" fill="#3b82f6" rx="4" opacity="0.2" />
        <text x="50" y="42" fill="#60a5fa" fontSize="9" fontWeight="bold">Customer</text>
        <rect x="10" y="75" width="280" height="55" fill="#10b981" rx="4" opacity="0.2" />
        <text x="50" y="107" fill="#34d399" fontSize="9" fontWeight="bold">Support</text>
        <rect x="10" y="140" width="280" height="55" fill="#8b5cf6" rx="4" opacity="0.2" />
        <text x="50" y="172" fill="#a78bfa" fontSize="9" fontWeight="bold">System</text>
        <rect x="100" y="20" width="60" height="30" fill="#3b82f6" rx="3" />
        <text x="130" y="39" textAnchor="middle" fill="#fff" fontSize="8">Request</text>
        <rect x="180" y="85" width="60" height="30" fill="#10b981" rx="3" />
        <text x="210" y="104" textAnchor="middle" fill="#fff" fontSize="8">Process</text>
        <rect x="100" y="150" width="60" height="30" fill="#8b5cf6" rx="3" />
        <text x="130" y="169" textAnchor="middle" fill="#fff" fontSize="8">Respond</text>
        <line x1="160" y1="35" x2="180" y2="85" stroke="#666" strokeWidth="1.5" markerEnd="url(#a4)" />
        <line x1="180" y1="115" x2="160" y2="150" stroke="#666" strokeWidth="1.5" markerEnd="url(#a4)" />
        <defs><marker id="a4" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
      </svg>
    ),
  },
];

const BOARD_TEMPLATES = TEMPLATES.filter(t =>
  ['system-architecture', 'rest-api', 'database-schema', 'fullstack-mapping', 'flowchart'].includes(t.id)
);

const BOARD_TEMPLATE_PREVIEWS: Record<string, React.ReactNode> = {
  'system-architecture': (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <rect x="20" y="80" width="70" height="40" fill="#34d399" rx="4" />
      <text x="55" y="105" textAnchor="middle" fill="#000" fontSize="9">Frontend</text>
      <rect x="115" y="80" width="70" height="40" fill="#60a5fa" rx="4" />
      <text x="150" y="105" textAnchor="middle" fill="#fff" fontSize="9">API</text>
      <rect x="210" y="80" width="70" height="40" fill="#a78bfa" rx="4" />
      <text x="245" y="105" textAnchor="middle" fill="#fff" fontSize="9">Backend</text>
      <rect x="115" y="155" width="70" height="35" fill="#fbbf24" rx="4" />
      <text x="150" y="177" textAnchor="middle" fill="#000" fontSize="9">Database</text>
      <line x1="90" y1="100" x2="115" y2="100" stroke="#666" strokeWidth="1.5" markerEnd="url(#sa1)" />
      <line x1="185" y1="100" x2="210" y2="100" stroke="#666" strokeWidth="1.5" markerEnd="url(#sa1)" />
      <line x1="245" y1="120" x2="185" y2="155" stroke="#666" strokeWidth="1.5" markerEnd="url(#sa1)" />
      <defs><marker id="sa1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
    </svg>
  ),
  'rest-api': (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <rect x="10" y="30" width="80" height="60" fill="#34d399" rx="4" />
      <text x="50" y="50" textAnchor="middle" fill="#000" fontSize="8" fontWeight="bold">Users API</text>
      <text x="50" y="63" textAnchor="middle" fill="#000" fontSize="7">GET /users</text>
      <text x="50" y="74" textAnchor="middle" fill="#000" fontSize="7">POST /users</text>
      <rect x="110" y="30" width="80" height="60" fill="#60a5fa" rx="4" />
      <text x="150" y="50" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">Posts API</text>
      <text x="150" y="63" textAnchor="middle" fill="#fff" fontSize="7">GET /posts</text>
      <text x="150" y="74" textAnchor="middle" fill="#fff" fontSize="7">POST /posts</text>
      <rect x="210" y="30" width="80" height="60" fill="#fbbf24" rx="4" />
      <text x="250" y="50" textAnchor="middle" fill="#000" fontSize="8" fontWeight="bold">Auth API</text>
      <text x="250" y="63" textAnchor="middle" fill="#000" fontSize="7">POST /login</text>
      <text x="250" y="74" textAnchor="middle" fill="#000" fontSize="7">GET /me</text>
      <rect x="60" y="130" width="180" height="30" fill="#f472b6" rx="4" />
      <text x="150" y="150" textAnchor="middle" fill="#fff" fontSize="8">{'{'}data, error, status{'}'}</text>
    </svg>
  ),
  'database-schema': (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <rect x="10" y="40" width="80" height="70" fill="#34d399" rx="4" />
      <text x="50" y="58" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Users</text>
      <line x1="10" y1="65" x2="90" y2="65" stroke="#000" strokeWidth="0.5" />
      <text x="50" y="78" textAnchor="middle" fill="#000" fontSize="7">id: UUID</text>
      <text x="50" y="89" textAnchor="middle" fill="#000" fontSize="7">email: String</text>
      <rect x="110" y="40" width="80" height="70" fill="#60a5fa" rx="4" />
      <text x="150" y="58" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">Posts</text>
      <line x1="110" y1="65" x2="190" y2="65" stroke="#fff" strokeWidth="0.5" />
      <text x="150" y="78" textAnchor="middle" fill="#fff" fontSize="7">id: UUID</text>
      <text x="150" y="89" textAnchor="middle" fill="#fff" fontSize="7">userId: UUID</text>
      <rect x="210" y="40" width="80" height="70" fill="#fbbf24" rx="4" />
      <text x="250" y="58" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Comments</text>
      <line x1="210" y1="65" x2="290" y2="65" stroke="#000" strokeWidth="0.5" />
      <text x="250" y="78" textAnchor="middle" fill="#000" fontSize="7">id: UUID</text>
      <text x="250" y="89" textAnchor="middle" fill="#000" fontSize="7">postId: UUID</text>
      <line x1="90" y1="75" x2="110" y2="75" stroke="#666" strokeWidth="1.5" markerEnd="url(#db1)" />
      <line x1="190" y1="75" x2="210" y2="75" stroke="#666" strokeWidth="1.5" markerEnd="url(#db1)" />
      <text x="100" y="70" textAnchor="middle" fill="#ccc" fontSize="7">1:N</text>
      <text x="200" y="70" textAnchor="middle" fill="#ccc" fontSize="7">1:N</text>
      <defs><marker id="db1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
    </svg>
  ),
  'fullstack-mapping': (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <rect x="10" y="30" width="70" height="30" fill="#34d399" rx="3" />
      <text x="45" y="50" textAnchor="middle" fill="#000" fontSize="8">Login Page</text>
      <rect x="10" y="80" width="70" height="30" fill="#34d399" rx="3" />
      <text x="45" y="100" textAnchor="middle" fill="#000" fontSize="8">Dashboard</text>
      <rect x="10" y="130" width="70" height="30" fill="#34d399" rx="3" />
      <text x="45" y="150" textAnchor="middle" fill="#000" fontSize="8">Profile</text>
      <rect x="115" y="30" width="70" height="30" fill="#60a5fa" rx="3" />
      <text x="150" y="50" textAnchor="middle" fill="#fff" fontSize="7">POST /auth/login</text>
      <rect x="115" y="80" width="70" height="30" fill="#60a5fa" rx="3" />
      <text x="150" y="100" textAnchor="middle" fill="#fff" fontSize="7">GET /api/stats</text>
      <rect x="115" y="130" width="70" height="30" fill="#60a5fa" rx="3" />
      <text x="150" y="150" textAnchor="middle" fill="#fff" fontSize="7">GET /api/user</text>
      <circle cx="245" cy="100" r="35" fill="#fbbf24" />
      <text x="245" y="104" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">MongoDB</text>
      <line x1="80" y1="45" x2="115" y2="45" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <line x1="80" y1="95" x2="115" y2="95" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <line x1="80" y1="145" x2="115" y2="145" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <line x1="185" y1="45" x2="215" y2="80" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <line x1="185" y1="95" x2="210" y2="100" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <line x1="185" y1="145" x2="215" y2="120" stroke="#666" strokeWidth="1" markerEnd="url(#fs1)" />
      <defs><marker id="fs1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
    </svg>
  ),
  'flowchart': (
    <svg viewBox="0 0 300 200" className="w-full h-full">
      <circle cx="150" cy="25" r="18" fill="#34d399" />
      <text x="150" y="29" textAnchor="middle" fill="#000" fontSize="9">Start</text>
      <rect x="110" y="60" width="80" height="30" fill="#60a5fa" rx="4" />
      <text x="150" y="80" textAnchor="middle" fill="#fff" fontSize="9">Process</text>
      <polygon points="150,105 190,128 150,151 110,128" fill="#fbbf24" />
      <text x="150" y="132" textAnchor="middle" fill="#000" fontSize="8">Decision?</text>
      <circle cx="150" cy="175" r="15" fill="#f87171" />
      <text x="150" y="179" textAnchor="middle" fill="#fff" fontSize="9">End</text>
      <line x1="150" y1="43" x2="150" y2="60" stroke="#666" strokeWidth="1.5" markerEnd="url(#fc1)" />
      <line x1="150" y1="90" x2="150" y2="105" stroke="#666" strokeWidth="1.5" markerEnd="url(#fc1)" />
      <line x1="150" y1="151" x2="150" y2="160" stroke="#666" strokeWidth="1.5" markerEnd="url(#fc1)" />
      <defs><marker id="fc1" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><polygon points="0 0,6 3,0 6" fill="#666" /></marker></defs>
    </svg>
  ),
};

type Panel = 'shapes' | 'uml' | 'class' | 'relationships' | 'templates' | null;

export default function FlowBoard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const boardId = searchParams.get('id') || 'default';
  const { user } = useAuth();
  const userId = user?.id || user?.email || '';
  const [activePanel, setActivePanel] = useState<Panel>(null);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const { socketStatus, onlineUsers, socketReady, messages, sendMessage, mySocketId } = useRealtimeBoard(boardId);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState<BoardSummary | null>(null);

  const handleSummarize = (nodes: any[], edges: any[]) => {
    // Convert ReactFlow nodes to BoardElement shape for summarizeBoard
    const elements = nodes
      .filter(n => n.data?.label)
      .map((n, i) => ({
        id: n.id,
        type: (n.type === 'diamond' ? 'diamond'
          : n.type === 'circle' ? 'circle'
          : n.type === 'class' ? 'class-diagram'
          : 'rectangle') as any,
        x: n.position?.x ?? 0,
        y: n.position?.y ?? 0,
        width: n.style?.width ?? 150,
        height: n.style?.height ?? 80,
        content: n.data.label ?? '',
        color: n.data?.style?.background ?? '#60a5fa',
        zIndex: i,
      }));
    // Add arrow placeholders for edge count
    edges.forEach((e, i) => elements.push({
      id: e.id, type: 'arrow' as any,
      x: 0, y: 0, width: 0, height: 0,
      content: e.label ?? '', color: '#888', zIndex: 1000 + i,
    }));
    const s = summarizeBoard(elements, `Flowchart Board`);
    setSummary(s);
    setShowSummary(true);
  };

  // Fetch board data BEFORE rendering FlowCanvas
  const [initialNodes, setInitialNodes] = useState<any[] | null>(null);
  const [initialEdges, setInitialEdges] = useState<any[]>([]);

  useEffect(() => {
    if (!boardId || !userId) return;
    setInitialNodes(null);
    fetch(`${API_URL}/api/boards/${boardId}?userId=${encodeURIComponent(userId)}`)
      .then(r => r.json())
      .then(data => {
        setInitialNodes(data?.flowNodes || []);
        setInitialEdges(data?.flowEdges || []);
      })
      .catch(() => {
        setInitialNodes([]);
        setInitialEdges([]);
      });
  }, [boardId, userId]);

  // These refs are passed down to FlowCanvas via events
  const togglePanel = (panel: Panel) => {
    setActivePanel((prev) => (prev === panel ? null : panel));
  };

  const toolbarItems = [
    { id: 'shapes' as Panel, icon: Shapes, label: 'Basic Shapes' },
    { id: 'uml' as Panel, icon: Network, label: 'Use Case / UML' },
    { id: 'class' as Panel, icon: BookOpen, label: 'Class Diagram' },
    { id: 'relationships' as Panel, icon: GitBranch, label: 'Relationships' },
  ];

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <ConnectionBanner status={socketStatus} />
      {/* Header */}
      <motion.header
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-3 px-4 py-2.5 border-b border-border bg-card/95 backdrop-blur-sm shrink-0 relative z-50"
      >
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate('/')}>
          <ArrowLeft className="w-4 h-4" />
        </Button>

        <div style={{ overflow: 'visible' }}><CubeLogo size={24} /></div>

        <div>
          <h1 className="text-sm font-bold text-foreground leading-tight">Collab Board</h1>
          <p className="text-[10px] text-muted-foreground">Software Flow Designer</p>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs gap-1.5"
          onClick={() => navigate(`/board?id=${boardId}`)}
        >
          <Pencil className="w-3 h-3" />
          Draw Mode
        </Button>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground px-2 py-1 rounded-full bg-muted border border-border">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <Users className="w-3 h-3" />
            {onlineUsers.length > 0 ? `${onlineUsers.length} online` : 'Connecting...'}
          </div>
          <UserMenu />
        </div>
      </motion.header>

      {/* Toolbar */}
      <motion.div
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex items-center gap-2 px-3 py-2 border-b border-border bg-card/90 backdrop-blur-sm shrink-0 flex-wrap"
      >
        {/* Shape panels */}
        <div className="flex items-center gap-1">
          {toolbarItems.map((item) => (
            <Button
              key={item.id}
              variant={activePanel === item.id ? 'default' : 'ghost'}
              size="sm"
              className={`h-8 gap-1.5 text-xs px-2.5 ${activePanel === item.id ? 'shadow-md shadow-primary/20' : ''}`}
              onClick={() => togglePanel(item.id)}
              title={item.label}
            >
              <item.icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{item.label}</span>
            </Button>
          ))}
        </div>

        <Separator orientation="vertical" className="h-5" />

        {/* Templates */}
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs px-2.5"
          onClick={() => setShowTemplateDialog(true)}
        >
          <LayoutTemplate className="w-3.5 h-3.5" />
          Templates
        </Button>

        <div className="ml-auto flex items-center gap-1.5">
          {saveStatus === 'saving' && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
              <span className="w-2.5 h-2.5 border border-muted-foreground/50 border-t-muted-foreground rounded-full animate-spin" />
              Saving…
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="flex items-center gap-1 text-[10px] text-emerald-500">
              ✓ Saved to files
            </span>
          )}
          <span className="text-[10px] text-muted-foreground hidden md:block">
            Drag shapes onto canvas · Connect nodes by dragging handles · Double-click to edit
          </span>
        </div>
      </motion.div>

      {/* Canvas area */}
      <div className="flex-1 relative overflow-hidden">
        {initialNodes === null ? (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground text-sm">
            <span className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin mr-2" />
            Loading board…
          </div>
        ) : (
          <FlowCanvas
            key={boardId}
            boardId={boardId}
            initialNodes={initialNodes}
            initialEdges={initialEdges}
            socket={socketReady}
            roomId={boardId}
            showNodesPanel={activePanel === 'shapes'}
            onShowNodes={() => togglePanel('shapes')}
            showUMLPanel={activePanel === 'uml'}
            onToggleUML={() => togglePanel('uml')}
            showClassPanel={activePanel === 'class'}
            onToggleClass={() => togglePanel('class')}
            showRelPanel={activePanel === 'relationships'}
            onToggleRel={() => togglePanel('relationships')}
            onSaveStatus={setSaveStatus}
            onSummarize={handleSummarize}
          />
        )}

        {/* Summary panel */}
        {showSummary && summary && (
          <BoardSummaryPanel summary={summary} onClose={() => setShowSummary(false)} />
        )}
        <CollabChat messages={messages} sendMessage={sendMessage} mySocketId={mySocketId} onlineCount={onlineUsers.length} />
      </div>

      {/* Template Dialog */}
      <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="px-6 py-4 border-b border-border shrink-0">
            <DialogTitle className="flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-primary" />
              Flow Templates
            </DialogTitle>
            <p className="text-xs text-muted-foreground mt-1">
              Choose a template to get started quickly with your software flow diagram
            </p>
          </DialogHeader>

          <div className="overflow-y-auto flex-1 p-6">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Flowchart & Diagram Templates
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
              {FLOW_TEMPLATES.map((t) => (
                <motion.button
                  key={t.id}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('flowboard:load-template', { detail: { templateId: t.id } }));
                    setShowTemplateDialog(false);
                  }}
                  className="group text-left rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all overflow-hidden"
                >
                  <div className="aspect-video bg-muted/50 p-3 flex items-center justify-center">
                    {t.preview}
                  </div>
                  <div className="p-3">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                        {t.name}
                      </h3>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">
                        {t.category}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>
                  </div>
                </motion.button>
              ))}
            </div>

            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Software Architecture Templates
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {BOARD_TEMPLATES.map((t) => (
                <motion.button
                  key={t.id}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    window.dispatchEvent(new CustomEvent('flowboard:load-board-template', { detail: { templateId: t.id } }));
                    setShowTemplateDialog(false);
                  }}
                  className="group text-left rounded-xl border border-border bg-card hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/10 transition-all overflow-hidden"
                >
                  <div className="aspect-video bg-muted/50 p-3 flex items-center justify-center">
                    {BOARD_TEMPLATE_PREVIEWS[t.id] || <div className="text-3xl">🏗️</div>}
                  </div>
                  <div className="p-3">
                    <h3 className="text-sm font-semibold text-foreground group-hover:text-cyan-400 transition-colors mb-1">
                      {t.name}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{t.description}</p>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
