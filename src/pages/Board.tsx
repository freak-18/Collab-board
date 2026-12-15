import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, GitBranch, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import UserMenu from '@/components/UserMenu';
import MuralCanvas from '@/components/board/MuralCanvas';
import CollabChat from '@/components/board/CollabChat';
import { useRealtimeBoard } from '@/hooks/useRealtimeBoard';
import { motion } from 'framer-motion';
import CubeLogo from '@/components/CubeLogo';

export default function Board() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const boardId = searchParams.get('id') || 'default';
  const isReadOnly = searchParams.get('mode') === 'view';
  const { onlineUsers, broadcast, isOwner, mySocketId, kickUser, sendCursor, remoteCursors, messages, sendMessage } = useRealtimeBoard(isReadOnly ? '' : boardId);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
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
          <p className="text-[10px] text-muted-foreground">
            {isReadOnly ? '👁️ View only' : 'Real-time infinite canvas'}
          </p>
        </div>

        <div className="h-4 w-px bg-border mx-1" />

        <Button
          variant="outline"
          size="sm"
          className="h-7 text-xs gap-1.5"
          onClick={() => navigate(`/flowboard?id=${boardId}`)}
        >
          <GitBranch className="w-3 h-3" />
          Flowchart Mode
        </Button>

        <div className="ml-auto flex items-center gap-3">

          {/* Online users avatars + count */}
          <div className="flex items-center gap-2">
            {/* Stacked avatars */}
            {onlineUsers.length > 0 && (
              <div className="flex items-center">
                {onlineUsers.slice(0, 4).map((u, i) => (
                  <div
                    key={u.socketId}
                    title={u.username}
                    className="w-6 h-6 rounded-full border-2 border-background flex items-center justify-center text-[10px] font-bold text-white"
                    style={{
                      backgroundColor: u.avatarColor,
                      marginLeft: i === 0 ? 0 : -8,
                      zIndex: 10 - i,
                      position: 'relative',
                    }}
                  >
                    {u.username.charAt(0).toUpperCase()}
                  </div>
                ))}
                {onlineUsers.length > 4 && (
                  <div
                    className="w-6 h-6 rounded-full border-2 border-background bg-muted flex items-center justify-center text-[9px] font-bold text-muted-foreground"
                    style={{ marginLeft: -8, position: 'relative', zIndex: 6 }}
                  >
                    +{onlineUsers.length - 4}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground px-2 py-1 rounded-full bg-muted border border-border">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span>{onlineUsers.length > 0 ? `${onlineUsers.length} online` : 'Connecting...'}</span>
            </div>
          </div>

          <UserMenu />
        </div>
      </motion.header>

      <div className="flex-1 min-h-0 overflow-hidden relative">
        <MuralCanvas broadcast={broadcast} onlineUsers={onlineUsers} isReadOnly={isReadOnly} isOwner={isOwner} mySocketId={mySocketId} kickUser={kickUser} sendCursor={sendCursor} remoteCursors={remoteCursors} />
        <CollabChat messages={messages} sendMessage={sendMessage} mySocketId={mySocketId} onlineCount={onlineUsers.length} />
      </div>
    </div>
  );
}
