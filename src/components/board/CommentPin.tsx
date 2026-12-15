import { useState } from 'react';
import type { BoardComment } from '@/hooks/useBoardElements';
import { MessageCircle, Check } from 'lucide-react';

interface Props {
  comment: BoardComment;
  onResolve: () => void;
}

export default function CommentPin({ comment, onResolve }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="absolute" style={{ left: comment.x, top: comment.y, zIndex: 9999 }}>
      <button
        className="w-7 h-7 rounded-full bg-warning flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
        onClick={() => setOpen(!open)}
      >
        <MessageCircle className="w-3.5 h-3.5 text-primary-foreground" />
      </button>

      {open && (
        <div className="absolute left-8 top-0 w-56 rounded-lg border border-border bg-card p-3 shadow-xl animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-foreground">{comment.author}</span>
            <span className="text-[10px] text-muted-foreground">
              {new Date(comment.created_at).toLocaleTimeString()}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">{comment.content}</p>
          <button
            onClick={onResolve}
            className="flex items-center gap-1 text-[10px] text-success hover:underline"
          >
            <Check className="w-3 h-3" /> Resolve
          </button>
        </div>
      )}
    </div>
  );
}
