import { create } from 'zustand';

export type ElementType =
  | 'sticky' | 'rectangle' | 'circle' | 'diamond' | 'text' | 'arrow'
  | 'class-diagram' | 'interface-box' | 'database-icon' | 'server-icon';

export interface BoardElement {
  id: string;
  type: ElementType;
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  color: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: 'normal' | 'bold';
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'left' | 'center' | 'right';
  textColor?: string;
  rotation?: number;
  opacity?: number;
  groupId?: string;
  votes?: number;
  zIndex: number;
  locked?: boolean;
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
  authorId: string;
  replies: Array<{ id: string; author: string; content: string; timestamp: string }>;
  mentions: string[];
  resolved: boolean;
  timestamp: string;
}

export interface Group {
  id: string;
  elementIds: string[];
  name?: string;
}

export interface BoardState {
  id: string;
  name: string;
  elements: BoardElement[];
  connections: Connection[];
  comments: Comment[];
  groups: Group[];
  votingEnabled: boolean;
  snapToGrid: boolean;
  gridSize: number;
  zoom: number;
  pan: { x: number; y: number };
}

interface HistoryState {
  past: BoardState[];
  present: BoardState;
  future: BoardState[];
}

interface BoardStore {
  history: HistoryState;
  selectedIds: string[];
  clipboard: BoardElement[];
  
  // Actions
  addElement: (element: Omit<BoardElement, 'id'>) => void;
  addElementWithId: (element: BoardElement) => void;
  updateElement: (id: string, updates: Partial<BoardElement>) => void;
  deleteElement: (id: string) => void;
  duplicateElement: (id: string) => void;
  
  addConnection: (connection: Omit<Connection, 'id'>) => void;
  deleteConnection: (id: string) => void;
  
  addComment: (comment: Omit<Comment, 'id' | 'timestamp'>) => void;
  replyToComment: (commentId: string, reply: { author: string; content: string }) => void;
  resolveComment: (id: string) => void;
  
  createGroup: (elementIds: string[]) => void;
  ungroup: (groupId: string) => void;
  
  setSelectedIds: (ids: string[]) => void;
  selectAll: () => void;
  deselectAll: () => void;
  
  alignElements: (type: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => void;
  distributeElements: (direction: 'horizontal' | 'vertical') => void;
  
  bringToFront: (id: string) => void;
  sendToBack: (id: string) => void;
  
  copy: () => void;
  paste: () => void;
  cut: () => void;
  
  undo: () => void;
  redo: () => void;
  
  setZoom: (zoom: number) => void;
  setPan: (pan: { x: number; y: number }) => void;
  setZoomAndPan: (zoom: number, pan: { x: number; y: number }) => void;
  fitToScreen: () => void;
  
  toggleVoting: () => void;
  voteElement: (id: string) => void;
  
  toggleSnapToGrid: () => void;
  
  loadTemplate: (template: Partial<BoardState>) => void;
  exportBoard: () => string;
  importBoard: (json: string) => void;
  
  createBoard: (name: string) => void;
  renameBoard: (name: string) => void;
  duplicateBoard: () => void;
  clearBoard: () => void;
}

const initialState: BoardState = {
  id: crypto.randomUUID(),
  name: 'Untitled Board',
  elements: [],
  connections: [],
  comments: [],
  groups: [],
  votingEnabled: false,
  snapToGrid: false,
  gridSize: 20,
  zoom: 1,
  pan: { x: 0, y: 0 },
};

export const useBoardStore = create<BoardStore>((set, get) => ({
    history: {
      past: [],
      present: initialState,
      future: [],
    },
    selectedIds: [],
    clipboard: [],

    addElement: (element) => set((state) => ({
      history: {
        past: [...state.history.past, state.history.present],
        present: {
          ...state.history.present,
          elements: [...state.history.present.elements, { ...element, id: crypto.randomUUID() }],
        },
        future: [],
      },
    })),

    // Used by remote receiver — preserves the sender's ID so updates match
    addElementWithId: (element) => set((state) => ({
      history: {
        past: [...state.history.past, state.history.present],
        present: {
          ...state.history.present,
          elements: [...state.history.present.elements, element],
        },
        future: [],
      },
    })),

    updateElement: (id, updates) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          elements: state.history.present.elements.map(el => 
            el.id === id ? { ...el, ...updates } : el
          ),
        },
      },
    })),

    deleteElement: (id) => set((state) => ({
      history: {
        past: [...state.history.past, state.history.present],
        present: {
          ...state.history.present,
          elements: state.history.present.elements.filter(el => el.id !== id),
        },
        future: [],
      },
    })),

    duplicateElement: (id) => set((state) => {
      const element = state.history.present.elements.find(el => el.id === id);
      if (!element) return state;
      const newElement = { ...element, id: crypto.randomUUID(), x: element.x + 20, y: element.y + 20 };
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: [...state.history.present.elements, newElement],
          },
        },
      };
    }),

    addConnection: (connection) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          connections: [...state.history.present.connections, { ...connection, id: crypto.randomUUID() }],
        },
      },
    })),

    deleteConnection: (id) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          connections: state.history.present.connections.filter(c => c.id !== id),
        },
      },
    })),

    addComment: (comment) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          comments: [...state.history.present.comments, { ...comment, id: crypto.randomUUID(), timestamp: new Date().toISOString(), replies: [] }],
        },
      },
    })),

    replyToComment: (commentId, reply) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          comments: state.history.present.comments.map(c => 
            c.id === commentId 
              ? { ...c, replies: [...c.replies, { ...reply, id: crypto.randomUUID(), timestamp: new Date().toISOString() }] }
              : c
          ),
        },
      },
    })),

    resolveComment: (id) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          comments: state.history.present.comments.map(c => c.id === id ? { ...c, resolved: true } : c),
        },
      },
    })),

    createGroup: (elementIds) => set((state) => {
      const newGroup = { id: crypto.randomUUID(), elementIds };
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            groups: [...state.history.present.groups, newGroup],
            elements: state.history.present.elements.map(el => 
              elementIds.includes(el.id) ? { ...el, groupId: newGroup.id } : el
            ),
          },
        },
      };
    }),

    ungroup: (groupId) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          groups: state.history.present.groups.filter(g => g.id !== groupId),
          elements: state.history.present.elements.map(el => {
            if (el.groupId === groupId) {
              const { groupId, ...rest } = el;
              return rest as BoardElement;
            }
            return el;
          }),
        },
      },
    })),

    setSelectedIds: (ids) => set({ selectedIds: ids }),
    selectAll: () => set((state) => ({ selectedIds: state.history.present.elements.map(el => el.id) })),
    deselectAll: () => set({ selectedIds: [] }),

    alignElements: (type) => set((state) => {
      const selected = state.history.present.elements.filter(el => state.selectedIds.includes(el.id));
      if (selected.length < 2) return state;

      const minX = Math.min(...selected.map(el => el.x));
      const maxX = Math.max(...selected.map(el => el.x + el.width));
      const minY = Math.min(...selected.map(el => el.y));
      const maxY = Math.max(...selected.map(el => el.y + el.height));
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: state.history.present.elements.map(el => {
              if (!state.selectedIds.includes(el.id)) return el;
              switch (type) {
                case 'left': return { ...el, x: minX };
                case 'center': return { ...el, x: centerX - el.width / 2 };
                case 'right': return { ...el, x: maxX - el.width };
                case 'top': return { ...el, y: minY };
                case 'middle': return { ...el, y: centerY - el.height / 2 };
                case 'bottom': return { ...el, y: maxY - el.height };
                default: return el;
              }
            }),
          },
        },
      };
    }),

    distributeElements: (direction) => set((state) => {
      const selected = state.history.present.elements.filter(el => state.selectedIds.includes(el.id));
      if (selected.length < 3) return state;

      const sorted = direction === 'horizontal' 
        ? [...selected].sort((a, b) => a.x - b.x)
        : [...selected].sort((a, b) => a.y - b.y);

      const first = sorted[0];
      const last = sorted[sorted.length - 1];
      const totalSpace = direction === 'horizontal'
        ? (last.x + last.width) - first.x
        : (last.y + last.height) - first.y;
      const spacing = totalSpace / (sorted.length - 1);

      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: state.history.present.elements.map(el => {
              const idx = sorted.findIndex(s => s.id === el.id);
              if (idx === -1) return el;
              if (direction === 'horizontal') {
                return { ...el, x: first.x + (spacing * idx) };
              } else {
                return { ...el, y: first.y + (spacing * idx) };
              }
            }),
          },
        },
      };
    }),

    bringToFront: (id) => set((state) => {
      const element = state.history.present.elements.find(el => el.id === id);
      if (!element) return state;
      const maxZ = Math.max(...state.history.present.elements.map(el => el.zIndex));
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: state.history.present.elements.map(el => 
              el.id === id ? { ...el, zIndex: maxZ + 1 } : el
            ),
          },
        },
      };
    }),

    sendToBack: (id) => set((state) => {
      const element = state.history.present.elements.find(el => el.id === id);
      if (!element) return state;
      const minZ = Math.min(...state.history.present.elements.map(el => el.zIndex));
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: state.history.present.elements.map(el => 
              el.id === id ? { ...el, zIndex: minZ - 1 } : el
            ),
          },
        },
      };
    }),

    copy: () => set((state) => ({
      clipboard: state.history.present.elements.filter(el => state.selectedIds.includes(el.id)),
    })),

    paste: () => set((state) => {
      const newElements = state.clipboard.map(el => ({
        ...el,
        id: crypto.randomUUID(),
        x: el.x + 20,
        y: el.y + 20,
      }));
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            elements: [...state.history.present.elements, ...newElements],
          },
        },
      };
    }),

    cut: () => set((state) => ({
      clipboard: state.history.present.elements.filter(el => state.selectedIds.includes(el.id)),
      selectedIds: [],
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          elements: state.history.present.elements.filter(el => !state.selectedIds.includes(el.id)),
        },
      },
    })),

    undo: () => set((state) => {
      if (state.history.past.length === 0) return state;
      return {
        history: {
          past: state.history.past.slice(0, -1),
          present: state.history.past[state.history.past.length - 1],
          future: [state.history.present, ...state.history.future],
        },
      };
    }),

    redo: () => set((state) => {
      if (state.history.future.length === 0) return state;
      return {
        history: {
          past: [...state.history.past, state.history.present],
          present: state.history.future[0],
          future: state.history.future.slice(1),
        },
      };
    }),

    setZoom: (zoom) => set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, zoom },
      },
    })),

    setPan: (pan) => set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, pan },
      },
    })),

    setZoomAndPan: (zoom: number, pan: { x: number; y: number }) => set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, zoom, pan },
      },
    })),
    
    fitToScreen: () => set((state) => {
      const elements = state.history.present.elements;
      if (elements.length === 0) return state;
      
      const minX = Math.min(...elements.map(el => el.x));
      const minY = Math.min(...elements.map(el => el.y));
      const maxX = Math.max(...elements.map(el => el.x + el.width));
      const maxY = Math.max(...elements.map(el => el.y + el.height));
      
      const width = maxX - minX;
      const height = maxY - minY;
      const zoom = Math.min(window.innerWidth / width, window.innerHeight / height) * 0.8;
      
      return {
        history: {
          ...state.history,
          present: {
            ...state.history.present,
            zoom,
            pan: { x: -minX * zoom + 50, y: -minY * zoom + 50 },
          },
        },
      };
    }),

    toggleVoting: () => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          votingEnabled: !state.history.present.votingEnabled,
        },
      },
    })),
    
    voteElement: (id) => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          elements: state.history.present.elements.map(el => 
            el.id === id ? { ...el, votes: (el.votes || 0) + 1 } : el
          ),
        },
      },
    })),

    toggleSnapToGrid: () => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          snapToGrid: !state.history.present.snapToGrid,
        },
      },
    })),

    loadTemplate: (template) => set((state) => ({
      history: {
        past: [...state.history.past, state.history.present],
        present: { ...state.history.present, ...template },
        future: [],
      },
    })),

    exportBoard: () => {
      const state = get().history.present;
      return JSON.stringify(state, null, 2);
    },

    importBoard: (json) => set((state) => {
      try {
        const imported = JSON.parse(json);
        return {
          history: {
            past: [...state.history.past, state.history.present],
            present: imported,
            future: [],
          },
        };
      } catch (e) {
        console.error('Invalid JSON');
        return state;
      }
    }),

    createBoard: (name) => set({
      history: {
        past: [],
        present: { ...initialState, id: crypto.randomUUID(), name },
        future: [],
      },
      selectedIds: [],
    }),

    renameBoard: (name) => set((state) => ({
      history: {
        ...state.history,
        present: { ...state.history.present, name },
      },
    })),

    duplicateBoard: () => set((state) => ({
      history: {
        ...state.history,
        present: {
          ...state.history.present,
          id: crypto.randomUUID(),
          name: `${state.history.present.name} (Copy)`,
        },
      },
    })),

    clearBoard: () => set((state) => ({
      history: {
        past: [...state.history.past, state.history.present],
        present: {
          ...state.history.present,
          elements: [],
          connections: [],
          comments: [],
          groups: [],
        },
        future: [],
      },
    })),
  }));
