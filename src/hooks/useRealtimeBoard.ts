import { useEffect, useState, useRef, useCallback } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { useAuth } from '@/contexts/LocalAuthContext';
import { useToast } from '@/hooks/use-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export type SocketStatus = 'connected' | 'disconnected' | 'reconnecting';

export interface OnlineUser {
  socketId: string;
  username: string;
  email?: string;
  avatarColor: string;
  isOwner?: boolean;
}

export interface RemoteCursor {
  socketId: string;
  username: string;
  avatarColor: string;
  x: number;
  y: number;
}

export interface ChatMessage {
  id: string;
  socketId: string;
  username: string;
  avatarColor: string;
  text: string;
  timestamp: number;
}

const AVATAR_COLORS = [
  '#22d3ee', '#a78bfa', '#f472b6', '#34d399',
  '#fbbf24', '#f87171', '#60a5fa', '#fb923c',
];

function colorForUser(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

export function useRealtimeBoard(boardId: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, RemoteCursor>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [socketStatus, setSocketStatus] = useState<SocketStatus>('disconnected');
  const [isOwner, setIsOwner] = useState(false);
  const [mySocketId, setMySocketId] = useState('');
  const [socketReady, setSocketReady] = useState<any>(null);

  const socketRef = useRef<any>(null);
  const mySocketIdRef = useRef('');
  const boardIdRef = useRef(boardId);
  const userRef = useRef(user);
  boardIdRef.current = boardId;
  userRef.current = user;

  const emitJoin = useCallback((socket: any) => {
    const bid = boardIdRef.current;
    const u = userRef.current;
    if (!socket || !bid) return;
    const username = u?.displayName || u?.email || `Guest-${socket.id?.slice(0, 4) ?? ''}`;
    socket.emit('join-board', {
      boardId: bid,
      user: {
        email: u?.email ?? '',
        username,
        avatarColor: colorForUser(u?.id ?? u?.email ?? socket.id ?? ''),
      },
    });
  }, []);

  useEffect(() => {
    if (!boardId) return;

    let socket: any;

    (async () => {
      try {
        const { io } = await import('socket.io-client');
        socket = io(API_URL, {
          transports: ['websocket', 'polling'],
          reconnection: true,
          reconnectionAttempts: 10,
          reconnectionDelay: 1000,
        });
        socketRef.current = socket;

        socket.on('connect', () => {
          setSocketStatus('connected');
          mySocketIdRef.current = socket.id;
          setMySocketId(socket.id);
          setSocketReady(socket);
          emitJoin(socket);
        });

        socket.on('disconnect', () => {
          setSocketStatus('disconnected');
          setIsOwner(false);
          setOnlineUsers([]);
          setRemoteCursors({});
          setSocketReady(null);
          mySocketIdRef.current = '';
          setMySocketId('');
        });

        socket.on('connect_error', () => setSocketStatus('reconnecting'));

        socket.on('reconnect', () => {
          mySocketIdRef.current = socket.id;
          setMySocketId(socket.id);
          emitJoin(socket);
        });

        socket.on('presence-update', ({ users, ownerId }: { users: any[]; ownerId: string }) => {
          const sid = mySocketIdRef.current || socket.id;
          mySocketIdRef.current = sid;
          setMySocketId(sid);
          setIsOwner(sid === ownerId);
          setOnlineUsers(users.map(u => ({
            socketId: u.socketId ?? '',
            username: u.username || u.email || 'Anonymous',
            email: u.email ?? '',
            avatarColor: u.avatarColor || colorForUser(u.socketId ?? ''),
            isOwner: u.socketId === ownerId,
          })));
          const activeIds = new Set(users.map((u: any) => u.socketId));
          setRemoteCursors(prev => {
            const next = { ...prev };
            Object.keys(next).forEach(id => { if (!activeIds.has(id)) delete next[id]; });
            return next;
          });
          // Owner broadcasts current board state to new joiners
          if (sid === ownerId && users.length > 1) {
            const elements = useBoardStore.getState().history.present.elements;
            elements.forEach(el => {
              socket.emit('board-update', { boardId, type: 'add', data: { element: el } });
            });
          }
        });

        socket.on('cursor-move', ({ socketId, username, avatarColor, x, y }: {
          socketId: string; username: string; avatarColor: string; x: number; y: number;
        }) => {
          if (socketId === mySocketIdRef.current) return;
          setRemoteCursors(prev => ({
            ...prev,
            [socketId]: { socketId, username, avatarColor, x, y },
          }));
        });

        // Chat messages
        socket.on('chat-message', (msg: ChatMessage) => {
          setMessages(prev => [...prev, msg]);
        });

        socket.on('kicked', ({ reason }: { reason: string }) => {
          toast({ title: 'Removed from board', description: reason, variant: 'destructive' });
          setTimeout(() => { window.location.href = '/'; }, 2000);
        });

        socket.on('board-update', ({ type, data }: { type: string; data: any }) => {
          const store = useBoardStore.getState();
          if (type === 'add' && data.element) store.addElementWithId(data.element);
          if (type === 'update' && data.id) store.updateElement(data.id, data.updates);
          if (type === 'delete' && data.id) store.deleteElement(data.id);
          if (type === 'clear') store.clearBoard();
        });

      } catch {
        setSocketStatus('disconnected');
      }
    })();

    return () => {
      socket?.disconnect();
      socketRef.current = null;
      setSocketReady(null);
      setOnlineUsers([]);
      setRemoteCursors({});
      setMessages([]);
      setMySocketId('');
      mySocketIdRef.current = '';
    };
  }, [boardId, emitJoin]);

  useEffect(() => {
    const socket = socketRef.current;
    if (!socket?.connected || !boardId || !user) return;
    emitJoin(socket);
  }, [user?.id, user?.email, boardId, emitJoin]);

  const broadcast = useCallback((type: string, data: any) => {
    socketRef.current?.emit('board-update', { boardId, type, data });
  }, [boardId]);

  const kickUser = useCallback((targetSocketId: string) => {
    socketRef.current?.emit('kick-user', { boardId, targetSocketId });
  }, [boardId]);

  const sendCursor = useCallback((x: number, y: number) => {
    const socket = socketRef.current;
    if (!socket?.connected) return;
    const u = userRef.current;
    socket.emit('cursor-move', {
      boardId,
      socketId: mySocketIdRef.current,
      username: u?.displayName || u?.email || 'Anonymous',
      avatarColor: colorForUser(u?.id ?? u?.email ?? mySocketIdRef.current ?? ''),
      x,
      y,
    });
  }, [boardId]);

  const sendMessage = useCallback((text: string) => {
    const socket = socketRef.current;
    if (!socket?.connected || !text.trim()) return;
    const u = userRef.current;
    const msg: ChatMessage = {
      id: `${Date.now()}-${mySocketIdRef.current}`,
      socketId: mySocketIdRef.current,
      username: u?.displayName || u?.email || 'Anonymous',
      avatarColor: colorForUser(u?.id ?? u?.email ?? mySocketIdRef.current ?? ''),
      text: text.trim(),
      timestamp: Date.now(),
    };
    // Add to own messages immediately
    setMessages(prev => [...prev, msg]);
    // Broadcast to others
    socket.emit('chat-message', { boardId, msg });
  }, [boardId]);

  return {
    broadcast, socketStatus, onlineUsers, remoteCursors,
    isOwner, mySocketId, kickUser, sendCursor,
    socketRef, socketReady, messages, sendMessage,
  };
}
