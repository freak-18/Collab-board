import { useEffect, useRef, useCallback, useState } from 'react';
import { useBoardStore } from '@/store/useBoardStore';
import { useAuth } from '@/contexts/LocalAuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export interface RecentBoard {
  id: string;
  name: string;
  updatedAt: string;
  hasDraw: boolean;
  hasFlow: boolean;
  drawElementCount: number;
  flowNodeCount: number;
}

// localStorage key is strictly per-user — no migration, no sharing
function userKey(userId: string) {
  return `boards_${userId}`;
}

export function getRecentBoards(userId: string): RecentBoard[] {
  try {
    return JSON.parse(localStorage.getItem(userKey(userId)) || '[]');
  } catch { return []; }
}

export function upsertRecentBoard(userId: string, board: RecentBoard) {
  const list = getRecentBoards(userId).filter(b => b.id !== board.id);
  localStorage.setItem(userKey(userId), JSON.stringify([board, ...list].slice(0, 20)));
}

export function deleteRecentBoard(userId: string, boardId: string) {
  const list = getRecentBoards(userId).filter(b => b.id !== boardId);
  localStorage.setItem(userKey(userId), JSON.stringify(list));
}

export function upsertDrawMode(userId: string, boardId: string, name: string, elementCount: number) {
  const existing = getRecentBoards(userId).find(b => b.id === boardId);
  const resolvedName = (name === 'Untitled Board' && existing?.name && existing.name !== 'Untitled Board')
    ? existing.name : name;
  upsertRecentBoard(userId, {
    id: boardId,
    name: resolvedName,
    updatedAt: new Date().toISOString(),
    hasDraw: true,
    hasFlow: existing?.hasFlow ?? false,
    drawElementCount: elementCount,
    flowNodeCount: existing?.flowNodeCount ?? 0,
  });
}

export function upsertFlowMode(userId: string, boardId: string, name: string, nodeCount: number) {
  const existing = getRecentBoards(userId).find(b => b.id === boardId);
  const resolvedName = (existing?.name && existing.name !== 'Flowchart Board')
    ? existing.name : name;
  upsertRecentBoard(userId, {
    id: boardId,
    name: resolvedName,
    updatedAt: new Date().toISOString(),
    hasDraw: existing?.hasDraw ?? false,
    hasFlow: true,
    drawElementCount: existing?.drawElementCount ?? 0,
    flowNodeCount: nodeCount,
  });
}

// Auto-save draw board — scoped to user via userId query param on server
export function useAutoSaveBoard(boardId: string) {
  const { user } = useAuth();
  const userId = user?.id || user?.email || '';

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef('');
  const initialLoadDoneRef = useRef(false);
  const loadedKeyRef = useRef('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Load board from server when boardId or user changes
  useEffect(() => {
    if (!boardId || !userId) return;
    const loadKey = `${userId}::${boardId}`;
    if (loadedKeyRef.current === loadKey) return;
    loadedKeyRef.current = loadKey;
    initialLoadDoneRef.current = false;
    lastSavedRef.current = '';

    // Reset store to blank while loading
    useBoardStore.getState().loadTemplate({
      id: boardId, name: 'Untitled Board',
      elements: [], connections: [], comments: [], groups: [],
    });

    fetch(`${API_URL}/api/boards/${boardId}?userId=${encodeURIComponent(userId)}`)
      .then(r => r.json())
      .then(data => {
        if (data?.id) {
          useBoardStore.getState().loadTemplate({
            ...data,
            id: boardId,
            name: data.name || 'Untitled Board',
            elements: data.elements || [],
            connections: data.connections || [],
            comments: data.comments || [],
            groups: data.groups || [],
          });
        }
      })
      .catch(() => {})
      .finally(() => { initialLoadDoneRef.current = true; });
  }, [boardId, userId]);

  const saveBoard = useCallback(async () => {
    if (!userId || !boardId || !initialLoadDoneRef.current) return;
    const state = useBoardStore.getState().history.present;
    const serialized = JSON.stringify({ elements: state.elements, name: state.name });
    if (serialized === lastSavedRef.current) return;
    lastSavedRef.current = serialized;
    setSaveStatus('saving');
    try {
      await fetch(`${API_URL}/api/boards/${boardId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...state, id: boardId, userId, type: 'draw' }),
      });
      upsertDrawMode(userId, boardId, state.name, state.elements.length);
      setSaveStatus('saved');
      if (savedTimerRef.current) clearTimeout(savedTimerRef.current);
      savedTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2000);
    } catch {
      setSaveStatus('idle');
    }
  }, [boardId, userId]);

  const boardState = useBoardStore(s => s.history.present);
  const elementsKey = JSON.stringify(boardState.elements) + boardState.name;

  useEffect(() => {
    if (!initialLoadDoneRef.current) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveBoard, 1500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elementsKey]);

  return { saveBoard, saveStatus };
}
