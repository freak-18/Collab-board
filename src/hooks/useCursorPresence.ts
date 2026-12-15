import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface CursorState {
  x: number;
  y: number;
  name: string;
  color: string;
}

const CURSOR_COLORS = ['#22d3ee', '#a78bfa', '#f472b6', '#34d399', '#fbbf24', '#f87171'];

function getRandomName() {
  const adjectives = ['Swift', 'Bright', 'Cool', 'Zen', 'Bold', 'Quick'];
  const animals = ['Fox', 'Owl', 'Cat', 'Wolf', 'Bear', 'Hawk'];
  return `${adjectives[Math.floor(Math.random() * adjectives.length)]} ${animals[Math.floor(Math.random() * animals.length)]}`;
}

export function useCursorPresence(boardId: string) {
  const [cursors, setCursors] = useState<Record<string, CursorState>>({});
  const myId = useRef(crypto.randomUUID());
  const myName = useRef(getRandomName());
  const myColor = useRef(CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]);

  useEffect(() => {
    const channel = supabase.channel(`cursors-${boardId}`, {
      config: { presence: { key: myId.current } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<CursorState>();
        const newCursors: Record<string, CursorState> = {};
        for (const [key, values] of Object.entries(state)) {
          if (key !== myId.current && values[0]) {
            newCursors[key] = values[0];
          }
        }
        setCursors(newCursors);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({ x: 0, y: 0, name: myName.current, color: myColor.current });
        }
      });

    return () => { supabase.removeChannel(channel); };
  }, [boardId]);

  const updateCursor = useCallback((x: number, y: number) => {
    const channel = supabase.channel(`cursors-${boardId}`);
    channel.track({ x, y, name: myName.current, color: myColor.current });
  }, [boardId]);

  return { cursors, updateCursor, myId: myId.current };
}
