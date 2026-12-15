import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Share2, Copy, Check, Users, Lock, Crown, X, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import type { OnlineUser } from '@/hooks/useRealtimeBoard';

interface ShareDialogProps {
  boardName: string;
  boardId: string;
  onlineUsers?: OnlineUser[];
  isOwner?: boolean;
  mySocketId?: string;
  kickUser?: (socketId: string) => void;
}

export default function ShareDialog({
  boardName, boardId,
  onlineUsers = [],
  isOwner = false,
  mySocketId = '',
  kickUser,
}: ShareDialogProps) {
  const [copied, setCopied] = useState(false);
  const [shareMode, setShareMode] = useState<'edit' | 'view'>('edit');
  const [confirmKick, setConfirmKick] = useState<string | null>(null); // socketId pending confirm
  const { toast } = useToast();

  const shareUrl = `${window.location.origin}/board?id=${boardId}&mode=${shareMode}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({ title: 'Link copied!', description: `Anyone with this link can ${shareMode} the board.` });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleKick = (socketId: string) => {
    kickUser?.(socketId);
    setConfirmKick(null);
    toast({ title: 'User removed', description: 'They have been removed from this board.' });
  };

  const others = onlineUsers.filter(u => u.socketId !== mySocketId);
  const me = onlineUsers.find(u => u.socketId === mySocketId);

  return (
    <Dialog onOpenChange={() => setConfirmKick(null)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-7 text-xs gap-1.5 relative">
          <Share2 className="w-3.5 h-3.5" />
          Share
          {onlineUsers.length > 1 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-green-500 text-[9px] text-white flex items-center justify-center font-bold">
              {onlineUsers.length}
            </span>
          )}
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Share "{boardName}"
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">

          {/* Online members */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium">
                {onlineUsers.length} {onlineUsers.length === 1 ? 'person' : 'people'} online
              </span>
              {isOwner && (
                <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1">
                  <Crown className="w-2.5 h-2.5" /> You are the owner
                </span>
              )}
            </div>

            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">

              {/* Me */}
              {me && (
                <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-primary/5 border border-primary/20">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 ring-2 ring-primary/40"
                    style={{ backgroundColor: me.avatarColor }}
                  >
                    {me.username.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">{me.username} <span className="text-muted-foreground">(you)</span></p>
                    {me.email && <p className="text-[10px] text-muted-foreground truncate">{me.email}</p>}
                  </div>
                  {isOwner && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/25 flex items-center gap-1 shrink-0">
                      <Crown className="w-2.5 h-2.5" /> owner
                    </span>
                  )}
                </div>
              )}

              {/* Others */}
              {others.length === 0 && !me && (
                <p className="text-xs text-muted-foreground px-1 py-2">No other members online. Share the link to invite collaborators.</p>
              )}

              {others.map(u => (
                <div key={u.socketId}>
                  <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-muted/40 border border-border">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                      style={{ backgroundColor: u.avatarColor }}
                    >
                      {u.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{u.username}</p>
                      {u.email && <p className="text-[10px] text-muted-foreground truncate">{u.email}</p>}
                    </div>

                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/15 text-green-400 border border-green-500/20 font-medium shrink-0">
                      editing
                    </span>

                    {/* Remove button — only visible to owner */}
                    {isOwner && (
                      <button
                        onClick={() => setConfirmKick(confirmKick === u.socketId ? null : u.socketId)}
                        className="ml-1 w-5 h-5 rounded-full flex items-center justify-center text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                        title="Remove from board"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Inline confirmation */}
                  {confirmKick === u.socketId && (
                    <div className="mx-1 mt-1 p-2.5 rounded-lg bg-red-500/10 border border-red-500/25 flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <p className="text-[10px] text-red-300 flex-1">Remove <span className="font-semibold">{u.username}</span> from this board?</p>
                      <button
                        onClick={() => handleKick(u.socketId)}
                        className="text-[10px] px-2 py-0.5 rounded bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shrink-0"
                      >
                        Remove
                      </button>
                      <button
                        onClick={() => setConfirmKick(null)}
                        className="text-[10px] px-2 py-0.5 rounded bg-muted hover:bg-muted/80 text-muted-foreground font-medium transition-colors shrink-0"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="h-px bg-border" />

          {/* Access mode */}
          <div>
            <label className="text-sm font-medium mb-2 block">Link access</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setShareMode('edit')}
                className={`flex items-center gap-2.5 p-3 rounded-lg border-2 transition-all ${
                  shareMode === 'edit' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold">Can edit</p>
                  <p className="text-[10px] text-muted-foreground">Full access</p>
                </div>
              </button>

              <button
                onClick={() => setShareMode('view')}
                className={`flex items-center gap-2.5 p-3 rounded-lg border-2 transition-all ${
                  shareMode === 'view' ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <Lock className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-semibold">View only</p>
                  <p className="text-[10px] text-muted-foreground">Read-only</p>
                </div>
              </button>
            </div>
          </div>

          {/* Link */}
          <div>
            <label className="text-sm font-medium mb-1.5 block">
              {shareMode === 'edit' ? '✏️ Edit link' : '👁️ View link'}
            </label>
            <div className="flex gap-2">
              <Input
                value={shareUrl}
                readOnly
                className="flex-1 text-xs font-mono"
                onClick={e => e.currentTarget.select()}
              />
              <Button onClick={handleCopy} size="sm" className="shrink-0">
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">
              {shareMode === 'edit'
                ? 'Anyone with this link can view and edit this board in real-time.'
                : 'Anyone with this link can view this board but cannot make changes.'}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
