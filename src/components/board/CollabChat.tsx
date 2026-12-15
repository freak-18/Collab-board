import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import type { ChatMessage } from '@/hooks/useRealtimeBoard';

interface Props {
  messages: ChatMessage[];
  sendMessage: (text: string) => void;
  mySocketId: string;
  onlineCount: number;
}

export default function CollabChat({ messages, sendMessage, mySocketId, onlineCount }: Props) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [unread, setUnread] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevLenRef = useRef(0);
  const openRef = useRef(open);
  openRef.current = open;

  // Track unread only for messages from others while panel is closed
  useEffect(() => {
    const newCount = messages.length;
    const prev = prevLenRef.current;
    if (newCount > prev) {
      const newMsgs = messages.slice(prev);
      const fromOthers = newMsgs.filter(m => m.socketId !== mySocketId);
      if (fromOthers.length > 0 && !openRef.current) {
        setUnread(u => u + fromOthers.length);
      }
    }
    prevLenRef.current = newCount;
  }, [messages, mySocketId]);

  // Clear unread + scroll when opened
  useEffect(() => {
    if (open) {
      setUnread(0);
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 50);
    }
  }, [open]);

  // Auto-scroll on new messages when open
  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, open]);

  const handleSend = useCallback(() => {
    if (!text.trim()) return;
    sendMessage(text);
    setText('');
  }, [text, sendMessage]);

  function fmt(ts: number) {
    return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="absolute bottom-4 right-4 z-50 flex flex-col items-end gap-2">
      {/* Chat panel */}
      {open && (
        <div className="w-72 h-96 flex flex-col rounded-2xl border border-border bg-card/95 backdrop-blur-sm shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-card shrink-0">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-violet-400" />
              <span className="text-xs font-semibold text-foreground">Board Chat</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-green-500/15 text-green-400 border border-green-500/20">
                {onlineCount} online
              </span>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-5 h-5 rounded-md hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2 min-h-0">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
                <MessageCircle className="w-8 h-8 text-muted-foreground/30" />
                <p className="text-xs text-muted-foreground/60">
                  No messages yet.<br />Say hello to your collaborators!
                </p>
              </div>
            ) : (
              messages.map(msg => {
                const isMe = msg.socketId === mySocketId;
                return (
                  <div key={msg.id} className={`flex gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div
                      className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5"
                      style={{ backgroundColor: msg.avatarColor }}
                    >
                      {msg.username.charAt(0).toUpperCase()}
                    </div>
                    <div className={`max-w-[75%] flex flex-col gap-0.5 ${isMe ? 'items-end' : 'items-start'}`}>
                      {!isMe && (
                        <span className="text-[9px] text-muted-foreground px-1">{msg.username}</span>
                      )}
                      <div
                        className={`px-2.5 py-1.5 rounded-2xl text-xs leading-relaxed break-words ${
                          isMe
                            ? 'bg-violet-600 text-white rounded-tr-sm'
                            : 'bg-muted text-foreground rounded-tl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[9px] text-muted-foreground/50 px-1">{fmt(msg.timestamp)}</span>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="flex items-center gap-2 px-3 py-2 border-t border-border shrink-0">
            <input
              ref={inputRef}
              value={text}
              onChange={e => setText(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }
              }}
              placeholder="Type a message…"
              className="flex-1 bg-muted/40 text-xs text-foreground px-3 py-1.5 rounded-lg border border-border focus:outline-none focus:border-violet-500/50 placeholder:text-muted-foreground/40"
            />
            <button
              onClick={handleSend}
              disabled={!text.trim()}
              className="w-7 h-7 rounded-lg bg-violet-600 hover:bg-violet-700 disabled:opacity-40 flex items-center justify-center transition-colors shrink-0"
            >
              <Send className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* Toggle button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="relative w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-700 flex items-center justify-center shadow-lg shadow-violet-500/30 transition-colors"
        title="Board Chat"
      >
        <MessageCircle className="w-5 h-5 text-white" />
        {unread > 0 && !open && (
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-[10px] text-white font-bold flex items-center justify-center">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </div>
  );
}
