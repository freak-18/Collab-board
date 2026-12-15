import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface BoardElement {
  id: string;
  board_id: string;
  type: 'sticky' | 'rectangle' | 'diamond' | 'circle' | 'text' | 'connector';
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  color: string;
  style: Record<string, unknown>;
  source_id: string | null;
  target_id: string | null;
  z_index: number;
}

export interface BoardComment {
  id: string;
  board_id: string;
  x: number;
  y: number;
  content: string;
  author: string;
  resolved: boolean;
  created_at: string;
}

export function useBoardElements(boardId: string) {
  const [elements, setElements] = useState<BoardElement[]>([]);
  const [comments, setComments] = useState<BoardComment[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      const [elemRes, comRes] = await Promise.all([
        supabase.from('board_elements').select('*').eq('board_id', boardId).order('z_index'),
        supabase.from('board_comments').select('*').eq('board_id', boardId).order('created_at'),
      ]);
      if (elemRes.data) setElements(elemRes.data as unknown as BoardElement[]);
      if (comRes.data) setComments(comRes.data as unknown as BoardComment[]);
      setLoading(false);
    };
    fetchData();
  }, [boardId]);

  // Realtime subscriptions
  useEffect(() => {
    const channel = supabase
      .channel(`board-${boardId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'board_elements', filter: `board_id=eq.${boardId}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setElements((prev) => [...prev, payload.new as unknown as BoardElement]);
        } else if (payload.eventType === 'UPDATE') {
          setElements((prev) => prev.map((e) => (e.id === (payload.new as any).id ? (payload.new as unknown as BoardElement) : e)));
        } else if (payload.eventType === 'DELETE') {
          setElements((prev) => prev.filter((e) => e.id !== (payload.old as any).id));
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'board_comments', filter: `board_id=eq.${boardId}` }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setComments((prev) => [...prev, payload.new as unknown as BoardComment]);
        } else if (payload.eventType === 'UPDATE') {
          setComments((prev) => prev.map((c) => (c.id === (payload.new as any).id ? (payload.new as unknown as BoardComment) : c)));
        } else if (payload.eventType === 'DELETE') {
          setComments((prev) => prev.filter((c) => c.id !== (payload.old as any).id));
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [boardId]);

  const addElement = useCallback(async (el: Omit<BoardElement, 'id' | 'board_id'>) => {
    await supabase.from('board_elements').insert({ ...el, board_id: boardId, style: el.style as any } as any);
  }, [boardId]);

  const updateElement = useCallback(async (id: string, updates: Partial<BoardElement>) => {
    const { style, ...rest } = updates;
    const payload = style ? { ...rest, style: style as any } : rest;
    await supabase.from('board_elements').update(payload as any).eq('id', id);
  }, []);

  const deleteElement = useCallback(async (id: string) => {
    await supabase.from('board_elements').delete().eq('id', id);
  }, []);

  const addComment = useCallback(async (x: number, y: number, content: string, author = 'Anonymous') => {
    await supabase.from('board_comments').insert({ board_id: boardId, x, y, content, author });
  }, [boardId]);

  const resolveComment = useCallback(async (id: string) => {
    await supabase.from('board_comments').update({ resolved: true }).eq('id', id);
  }, []);

  return { elements, comments, loading, addElement, updateElement, deleteElement, addComment, resolveComment };
}
