import { useEffect, useRef, useCallback } from 'react';
import { useAuth } from '@/contexts/LocalAuthContext';
import { upsertFlowMode } from './useSavedBoards';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function useFlowSave(
  boardId: string,
  nodes: any[],
  edges: any[],
  boardName = 'Flowchart Board',
  onSaveStatus?: (status: 'idle' | 'saving' | 'saved') => void
) {
  const { user } = useAuth();
  const userId = user?.id || user?.email || '';
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedRef = useRef('');
  const resolvedNameRef = useRef(boardName);
  const readyToSaveRef = useRef(false);

  const enableSave = useCallback(() => {
    readyToSaveRef.current = true;
  }, []);

  const saveBoard = useCallback(async () => {
    if (!userId || !boardId || !readyToSaveRef.current) return;
    const serializableNodes = nodes.map(n => ({
      ...n,
      data: { ...n.data, onLabelChange: undefined },
    }));
    const serialized = JSON.stringify({ nodes: serializableNodes, edges });
    if (serialized === lastSavedRef.current) return;
    lastSavedRef.current = serialized;
    try {
      onSaveStatus?.('saving');
      // Fetch existing name so we never overwrite a custom draw-mode name
      let nameToSave = resolvedNameRef.current;
      try {
        const existing = await fetch(
          `${API_URL}/api/boards/${boardId}?userId=${encodeURIComponent(userId)}`
        ).then(r => r.json());
        if (existing?.name && existing.name !== 'Flowchart Board') nameToSave = existing.name;
      } catch {}
      await fetch(`${API_URL}/api/boards/${boardId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: boardId,
          name: nameToSave,
          flowNodes: serializableNodes,
          flowEdges: edges,
          userId,
          type: 'flow',
        }),
      });
      upsertFlowMode(userId, boardId, nameToSave, nodes.length);
      onSaveStatus?.('saved');
      setTimeout(() => onSaveStatus?.('idle'), 2000);
    } catch {
      onSaveStatus?.('idle');
    }
  }, [boardId, userId, nodes, edges]);

  useEffect(() => {
    if (!boardId || !userId || !readyToSaveRef.current) return;
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(saveBoard, 1500);
    return () => { if (saveTimerRef.current) clearTimeout(saveTimerRef.current); };
  }, [nodes, edges, saveBoard, boardId, userId]);

  return { saveBoard, enableSave, resolvedNameRef };
}
