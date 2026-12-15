export type ElementType = 
  | 'sticky' | 'rectangle' | 'circle' | 'diamond' | 'triangle' | 'text'
  | 'connector' | 'arrow' | 'curved-connector'
  | 'class-diagram' | 'interface-box' | 'database-icon' | 'server-icon'
  | 'mind-map-node';

export interface BoardElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  color: string;
  style: Record<string, any>;
  groupId?: string;
  votes?: number;
  rotation?: number;
  zIndex: number;
}

export interface Connection {
  id: string;
  sourceId: string;
  targetId: string;
  type: 'straight' | 'curved' | 'arrow';
  color: string;
  label?: string;
}

export interface Comment {
  id: string;
  x: number;
  y: number;
  content: string;
  author: string;
  replies: Array<{ author: string; content: string; timestamp: string }>;
  reactions: Record<string, number>;
  resolved: boolean;
  timestamp: string;
}

export interface Group {
  id: string;
  elementIds: string[];
  name?: string;
}

export interface BoardState {
  elements: BoardElement[];
  connections: Connection[];
  comments: Comment[];
  groups: Group[];
  votingEnabled: boolean;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  state: BoardState;
}

export const TEMPLATES: Template[] = [
  {
    id: 'brainstorm',
    name: 'Brainstorm',
    description: 'Collaborative brainstorming session',
    state: {
      elements: [
        { id: '1', type: 'text', x: 100, y: 50, width: 300, height: 60, content: 'Brainstorming Topic', color: '#60a5fa', style: { fontSize: 24, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'sticky', x: 50, y: 150, width: 150, height: 150, content: 'Ideas', color: '#fbbf24', style: {}, zIndex: 1 },
        { id: '3', type: 'sticky', x: 250, y: 150, width: 150, height: 150, content: 'Questions', color: '#f472b6', style: {}, zIndex: 2 },
        { id: '4', type: 'sticky', x: 450, y: 150, width: 150, height: 150, content: 'Actions', color: '#34d399', style: {}, zIndex: 3 },
      ],
      connections: [],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'swot',
    name: 'SWOT Analysis',
    description: 'Strengths, Weaknesses, Opportunities, Threats',
    state: {
      elements: [
        { id: '1', type: 'rectangle', x: 50, y: 50, width: 250, height: 200, content: 'Strengths', color: '#34d399', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'rectangle', x: 350, y: 50, width: 250, height: 200, content: 'Weaknesses', color: '#f87171', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 1 },
        { id: '3', type: 'rectangle', x: 50, y: 300, width: 250, height: 200, content: 'Opportunities', color: '#60a5fa', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 2 },
        { id: '4', type: 'rectangle', x: 350, y: 300, width: 250, height: 200, content: 'Threats', color: '#fb923c', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 3 },
      ],
      connections: [],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'kanban',
    name: 'Kanban Board',
    description: 'Task management board',
    state: {
      elements: [
        { id: '1', type: 'rectangle', x: 50, y: 50, width: 200, height: 400, content: 'To Do', color: '#f87171', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'rectangle', x: 300, y: 50, width: 200, height: 400, content: 'In Progress', color: '#fbbf24', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 1 },
        { id: '3', type: 'rectangle', x: 550, y: 50, width: 200, height: 400, content: 'Done', color: '#34d399', style: { fontSize: 18, fontWeight: 'bold' }, zIndex: 2 },
      ],
      connections: [],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'flowchart',
    name: 'Flowchart',
    description: 'Process flow diagram',
    state: {
      elements: [
        { id: '1', type: 'circle', x: 200, y: 50, width: 120, height: 120, content: 'Start', color: '#34d399', style: {}, zIndex: 0 },
        { id: '2', type: 'rectangle', x: 180, y: 220, width: 160, height: 80, content: 'Process', color: '#60a5fa', style: {}, zIndex: 1 },
        { id: '3', type: 'diamond', x: 180, y: 350, width: 160, height: 120, content: 'Decision?', color: '#fbbf24', style: {}, zIndex: 2 },
        { id: '4', type: 'circle', x: 200, y: 520, width: 120, height: 120, content: 'End', color: '#f87171', style: {}, zIndex: 3 },
      ],
      connections: [
        { id: 'c1', sourceId: '1', targetId: '2', type: 'arrow', color: '#666' },
        { id: 'c2', sourceId: '2', targetId: '3', type: 'arrow', color: '#666' },
        { id: 'c3', sourceId: '3', targetId: '4', type: 'arrow', color: '#666', label: 'Yes' },
      ],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'system-architecture',
    name: 'System Architecture',
    description: 'Design system architecture and components',
    state: {
      elements: [
        { id: '1', type: 'text', x: 200, y: 30, width: 300, height: 40, content: 'System Architecture', color: '#60a5fa', style: { fontSize: 20, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'rectangle', x: 50, y: 100, width: 150, height: 100, content: 'Frontend\nReact/Vue', color: '#34d399', style: {}, zIndex: 1 },
        { id: '3', type: 'rectangle', x: 275, y: 100, width: 150, height: 100, content: 'API Gateway\nREST/GraphQL', color: '#60a5fa', style: {}, zIndex: 2 },
        { id: '4', type: 'rectangle', x: 500, y: 100, width: 150, height: 100, content: 'Backend\nNode/Python', color: '#a78bfa', style: {}, zIndex: 3 },
        { id: '5', type: 'database-icon', x: 275, y: 250, width: 150, height: 100, content: 'Database', color: '#fbbf24', style: {}, zIndex: 4 },
        { id: '6', type: 'server-icon', x: 500, y: 250, width: 150, height: 100, content: 'Cache/Redis', color: '#f472b6', style: {}, zIndex: 5 },
      ],
      connections: [
        { id: 'c1', sourceId: '2', targetId: '3', type: 'arrow', color: '#666' },
        { id: 'c2', sourceId: '3', targetId: '4', type: 'arrow', color: '#666' },
        { id: 'c3', sourceId: '4', targetId: '5', type: 'arrow', color: '#666' },
        { id: 'c4', sourceId: '4', targetId: '6', type: 'arrow', color: '#666' },
      ],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'rest-api',
    name: 'REST API Design',
    description: 'Design RESTful API endpoints and structure',
    state: {
      elements: [
        { id: '1', type: 'text', x: 200, y: 30, width: 300, height: 40, content: 'REST API Design', color: '#60a5fa', style: { fontSize: 20, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'class-diagram', x: 50, y: 100, width: 200, height: 150, content: 'GET /api/users\nGET /api/users/:id\nPOST /api/users\nPUT /api/users/:id\nDELETE /api/users/:id', color: '#34d399', style: {}, zIndex: 1 },
        { id: '3', type: 'class-diagram', x: 300, y: 100, width: 200, height: 150, content: 'GET /api/posts\nGET /api/posts/:id\nPOST /api/posts\nPUT /api/posts/:id\nDELETE /api/posts/:id', color: '#60a5fa', style: {}, zIndex: 2 },
        { id: '4', type: 'class-diagram', x: 550, y: 100, width: 200, height: 150, content: 'POST /api/auth/login\nPOST /api/auth/register\nPOST /api/auth/logout\nGET /api/auth/me', color: '#fbbf24', style: {}, zIndex: 3 },
        { id: '5', type: 'rectangle', x: 200, y: 300, width: 300, height: 80, content: 'Response Format:\n{ data, error, message, status }', color: '#f472b6', style: {}, zIndex: 4 },
      ],
      connections: [],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'database-schema',
    name: 'Database Schema',
    description: 'Design database tables and relationships',
    state: {
      elements: [
        { id: '1', type: 'text', x: 200, y: 30, width: 300, height: 40, content: 'Database Schema', color: '#60a5fa', style: { fontSize: 20, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'class-diagram', x: 50, y: 100, width: 200, height: 150, content: 'Users\n---\nid: UUID\nemail: String\npassword: String\ncreatedAt: Date', color: '#34d399', style: {}, zIndex: 1 },
        { id: '3', type: 'class-diagram', x: 300, y: 100, width: 200, height: 150, content: 'Posts\n---\nid: UUID\nuserId: UUID\ntitle: String\ncontent: Text\ncreatedAt: Date', color: '#60a5fa', style: {}, zIndex: 2 },
        { id: '4', type: 'class-diagram', x: 550, y: 100, width: 200, height: 150, content: 'Comments\n---\nid: UUID\npostId: UUID\nuserId: UUID\ncontent: Text\ncreatedAt: Date', color: '#fbbf24', style: {}, zIndex: 3 },
        { id: '5', type: 'database-icon', x: 325, y: 300, width: 150, height: 100, content: 'PostgreSQL', color: '#a78bfa', style: {}, zIndex: 4 },
      ],
      connections: [
        { id: 'c1', sourceId: '2', targetId: '3', type: 'arrow', color: '#666', label: '1:N' },
        { id: 'c2', sourceId: '3', targetId: '4', type: 'arrow', color: '#666', label: '1:N' },
        { id: 'c3', sourceId: '2', targetId: '4', type: 'arrow', color: '#666', label: '1:N' },
      ],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
  {
    id: 'fullstack-mapping',
    name: 'Full-Stack Mapping',
    description: 'Map frontend components to backend services',
    state: {
      elements: [
        { id: '1', type: 'text', x: 200, y: 30, width: 400, height: 40, content: 'Full-Stack Application Map', color: '#60a5fa', style: { fontSize: 20, fontWeight: 'bold' }, zIndex: 0 },
        { id: '2', type: 'rectangle', x: 50, y: 100, width: 180, height: 80, content: 'Login Page\n(React)', color: '#34d399', style: {}, zIndex: 1 },
        { id: '3', type: 'rectangle', x: 50, y: 220, width: 180, height: 80, content: 'Dashboard\n(React)', color: '#34d399', style: {}, zIndex: 2 },
        { id: '4', type: 'rectangle', x: 50, y: 340, width: 180, height: 80, content: 'Profile Page\n(React)', color: '#34d399', style: {}, zIndex: 3 },
        { id: '5', type: 'api-icon', x: 300, y: 100, width: 150, height: 80, content: 'POST /auth/login', color: '#60a5fa', style: {}, zIndex: 4 },
        { id: '6', type: 'api-icon', x: 300, y: 220, width: 150, height: 80, content: 'GET /api/stats', color: '#60a5fa', style: {}, zIndex: 5 },
        { id: '7', type: 'api-icon', x: 300, y: 340, width: 150, height: 80, content: 'GET /api/user/:id', color: '#60a5fa', style: {}, zIndex: 6 },
        { id: '8', type: 'database-icon', x: 550, y: 180, width: 150, height: 120, content: 'MongoDB', color: '#fbbf24', style: {}, zIndex: 7 },
      ],
      connections: [
        { id: 'c1', sourceId: '2', targetId: '5', type: 'arrow', color: '#666' },
        { id: 'c2', sourceId: '3', targetId: '6', type: 'arrow', color: '#666' },
        { id: 'c3', sourceId: '4', targetId: '7', type: 'arrow', color: '#666' },
        { id: 'c4', sourceId: '5', targetId: '8', type: 'arrow', color: '#666' },
        { id: 'c5', sourceId: '6', targetId: '8', type: 'arrow', color: '#666' },
        { id: 'c6', sourceId: '7', targetId: '8', type: 'arrow', color: '#666' },
      ],
      comments: [],
      groups: [],
      votingEnabled: false,
    },
  },
];

export const COLORS = [
  { name: 'Yellow', value: '#fbbf24' },
  { name: 'Pink', value: '#f472b6' },
  { name: 'Blue', value: '#60a5fa' },
  { name: 'Green', value: '#34d399' },
  { name: 'Purple', value: '#a78bfa' },
  { name: 'Orange', value: '#fb923c' },
  { name: 'Red', value: '#f87171' },
  { name: 'Cyan', value: '#22d3ee' },
];

export const EMOJIS = ['👍', '❤️', '🎉', '🤔', '👀', '🔥', '✅', '❌'];
