import { useNavigate } from 'react-router-dom';
import { Layout, ArrowRight, Cpu, GitBranch, Users, Code2, Sparkles, FolderOpen, Layers, Trash2, Plus, X, Monitor, Zap } from 'lucide-react';
import { useAuth } from '@/contexts/LocalAuthContext';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect, useCallback, useRef } from 'react';
import ParticleBackground from '@/components/ParticleBackground';
import { getRecentBoards, deleteRecentBoard, type RecentBoard } from '@/hooks/useSavedBoards';
import UserMenu from '@/components/UserMenu';
import CubeLogo from '@/components/CubeLogo';

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function ModeSelector() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [projects, setProjects] = useState<RecentBoard[]>([]);
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(() => {
    if (user) setProjects(getRecentBoards(user.id || user.email));
  }, [user]);

  useEffect(() => {
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, [refresh]);

  // Close picker on outside click
  useEffect(() => {
    if (!showPicker) return;
    const handler = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [showPicker]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!user) return;
    const userId = user.id || user.email;
    deleteRecentBoard(userId, id);
    // Also delete from server
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/api/boards/${id}?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    }).catch(() => {});
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const newProject = () => {
    setShowPicker(false);
    navigate(`/board?id=${crypto.randomUUID()}`);
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden relative flex flex-col">
      <ParticleBackground preset="network" />

      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -left-40 w-[70vw] h-[70vw] rounded-full bg-cyan-500/8 blur-[120px]" />
        <motion.div animate={{ x: [0, -30, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-40 -right-40 w-[70vw] h-[70vw] rounded-full bg-violet-500/8 blur-[120px]" />
      </div>

      {/* Navbar */}
      <motion.nav initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}
        className="relative z-[100] flex items-center justify-between px-8 py-4 border-b border-border/50 backdrop-blur-sm bg-background/60 pointer-events-auto">
        <div className="flex items-center gap-3">
          <div style={{ overflow: 'visible' }}>
            <CubeLogo size={24} />
          </div>
          <span className="font-bold text-foreground tracking-tight">Collab Board</span>
        </div>
        <div className="flex items-center gap-3">
          {user ? <UserMenu /> : (
            <Button size="sm" onClick={() => navigate('/signin')} className="gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white border-0">
              Sign In
            </Button>
          )}
        </div>
      </motion.nav>

      <div className="relative z-[2] flex flex-col items-center flex-1 px-8 py-10">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs text-primary font-medium mb-5">
            <Sparkles className="w-3 h-3" />
            Idea → Diagram → Code → Fullstack App
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-foreground tracking-tight mb-3 leading-tight">
            Sketch an Idea,
            <span className="block text-gradient">Ship a Product</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-lg mx-auto leading-relaxed">
            Draw your app on the board, summarize it into components, generate frontend code, then auto-build the backend — all in one flow.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.25 }}
          className="flex items-center gap-10 mb-10">
          {[{ label: 'Board → Prompt', value: '1-click', icon: Cpu }, { label: 'Frameworks', value: '6+', icon: Code2 }, { label: 'ZIP Export', value: 'Fullstack', icon: Users }]
            .map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 + i * 0.08 }} className="text-center">
                <div className="text-2xl font-bold text-foreground">{s.value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
              </motion.div>
            ))}
        </motion.div>

        {/* Mode cards — order: Collab Board → Frontend Builder → Backend Builder */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full max-w-5xl mb-8">

          {/* 1. Collaboration Board — opens picker */}
          <motion.div
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            className="relative" ref={pickerRef}>
            <motion.button
              whileHover={{ scale: showPicker ? 1 : 1.02, y: showPicker ? 0 : -3 }} whileTap={{ scale: 0.98 }}
              onClick={() => setShowPicker(v => !v)}
              className={`w-full group text-left rounded-2xl border bg-card/80 backdrop-blur-sm p-7 transition-all duration-300 hover:shadow-[0_0_40px_rgba(139,92,246,0.2)] ${showPicker ? 'border-violet-500/60 shadow-[0_0_40px_rgba(139,92,246,0.2)]' : 'border-border hover:border-violet-500/50'}`}>
              <div className="flex items-center justify-between mb-5">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <Layout className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gradient-to-r from-violet-500 to-purple-600 text-white">Step 1</span>
              </div>
              <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">Draw · Flowchart · Whiteboard</p>
              <h2 className="text-xl font-bold text-foreground mb-2">Collaboration Board</h2>
              <p className="text-xs text-muted-foreground leading-relaxed mb-5">
                Sketch your app idea, then hit ✨ Summarize to turn your diagram into a Frontend Builder prompt — the starting point of the whole flow.
              </p>
              <div className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-violet-500 to-purple-600 bg-clip-text text-transparent group-hover:gap-3 transition-all">
                {showPicker ? 'Choose below ↓' : 'Open / New Project'} <ArrowRight className="w-4 h-4 text-violet-500 opacity-70" />
              </div>
            </motion.button>

            {/* Inline project picker */}
            <AnimatePresence>
              {showPicker && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scaleY: 0.95 }}
                  animate={{ opacity: 1, y: 0, scaleY: 1 }}
                  exit={{ opacity: 0, y: -8, scaleY: 0.95 }}
                  transition={{ duration: 0.18 }}
                  style={{ transformOrigin: 'top' }}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl border border-violet-500/30 bg-card/95 backdrop-blur-xl shadow-2xl shadow-violet-500/10 overflow-hidden">

                  <button
                    onClick={newProject}
                    className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-violet-500/10 transition-colors border-b border-border/50 group">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
                      <Plus className="w-4 h-4 text-violet-400" />
                    </div>
                    <div className="text-left">
                      <p className="text-sm font-semibold text-foreground">New Project</p>
                      <p className="text-[10px] text-muted-foreground">Start fresh with a new board</p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>

                  {projects.length > 0 ? (
                    <div className="max-h-64 overflow-y-auto">
                      <p className="px-4 pt-2.5 pb-1 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Saved Projects</p>
                      {projects.map(p => (
                        <div key={p.id} className="group/row flex items-center gap-3 px-4 py-2.5 hover:bg-muted/20 transition-colors">
                          <div className="w-7 h-7 rounded-md bg-violet-500/15 flex items-center justify-center shrink-0">
                            <FolderOpen className="w-3.5 h-3.5 text-violet-400" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                            <div className="flex items-center gap-1.5 mt-0.5">
                              {p.hasDraw && <span className="text-[9px] px-1 py-0.5 rounded bg-violet-500/10 text-violet-400">Draw·{p.drawElementCount}</span>}
                              {p.hasFlow && <span className="text-[9px] px-1 py-0.5 rounded bg-emerald-500/10 text-emerald-400">Flow·{p.flowNodeCount}</span>}
                              <span className="text-[9px] text-muted-foreground/50">{timeAgo(p.updatedAt)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => { setShowPicker(false); navigate(`/board?id=${p.id}`); }}
                              className="flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md bg-violet-500/10 hover:bg-violet-500/25 text-violet-400 transition-colors">
                              <Layers className="w-2.5 h-2.5" /> Draw
                            </button>
                            <button onClick={() => { setShowPicker(false); navigate(`/flowboard?id=${p.id}`); }}
                              className="flex items-center gap-1 text-[10px] font-medium px-2 py-1 rounded-md bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-400 transition-colors">
                              <GitBranch className="w-2.5 h-2.5" /> Flow
                            </button>
                            <button onClick={(e) => handleDelete(e, p.id)}
                              className="w-6 h-6 rounded-md bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors opacity-0 group-hover/row:opacity-100">
                              <Trash2 className="w-2.5 h-2.5 text-red-400" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="px-4 py-3 text-xs text-muted-foreground/60">No saved projects yet — create one above.</p>
                  )}

                  <button onClick={() => setShowPicker(false)}
                    className="absolute top-2.5 right-3 w-6 h-6 rounded-md hover:bg-muted/40 flex items-center justify-center transition-colors">
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* 2. Frontend Builder */}
          <motion.button
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.35 }}
            whileHover={{ scale: 1.02, y: -3 }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/frontend')}
            className="group text-left rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-7 transition-all duration-300 hover:shadow-[0_0_40px_rgba(236,72,153,0.2)] hover:border-pink-500/50">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg">
                <Monitor className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gradient-to-r from-pink-500 to-rose-500 text-white">Step 2</span>
            </div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">React · Next.js · Vue</p>
            <h2 className="text-xl font-bold text-foreground mb-2">Frontend Builder</h2>
            <p className="text-xs text-muted-foreground leading-relaxed mb-5">
              Describe your UI — or send a summary straight from the board — and get production-ready components with API wiring. Feed the output into the Backend Builder.
            </p>
            <div className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent group-hover:gap-3 transition-all">
              Build Frontend <ArrowRight className="w-4 h-4 text-pink-500 opacity-70" />
            </div>
          </motion.button>

          {/* 3. Backend Builder */}
          <motion.button
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ scale: 1.02, y: -3 }} whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/builder')}
            className="group text-left rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-7 transition-all duration-300 hover:shadow-[0_0_40px_rgba(6,182,212,0.2)] hover:border-cyan-500/50">
            <div className="flex items-center justify-between mb-5">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center shadow-lg">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white">Step 3</span>
            </div>
            <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">FullStack Auto Architect</p>
            <h2 className="text-xl font-bold text-foreground mb-2">Backend Builder</h2>
            <p className="text-xs text-muted-foreground leading-relaxed mb-5">
              Paste frontend code — or use output from the Frontend Builder — to auto-generate a visual backend with routes, models, and full server code. Download as a ZIP.
            </p>
            <div className="flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-cyan-500 to-blue-500 bg-clip-text text-transparent group-hover:gap-3 transition-all">
              Open Builder <ArrowRight className="w-4 h-4 text-cyan-500 opacity-70" />
            </div>
          </motion.button>

        </div>

        {/* Saved Files section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }}
          className="w-full max-w-3xl rounded-2xl border border-border bg-card/80 backdrop-blur-sm overflow-hidden">

          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border/60">
            <FolderOpen className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-foreground">Saved Files</span>
            {projects.length > 0 && (
              <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary font-medium">{projects.length}</span>
            )}
          </div>

          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
              <FolderOpen className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">No saved projects yet</p>
              <p className="text-xs text-muted-foreground/50">Create a Collaboration Board — it auto-saves here</p>
            </div>
          ) : (
            <div className="divide-y divide-border/40">
              <AnimatePresence>
                {projects.map((p, i) => (
                  <motion.div key={p.id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -16 }}
                    transition={{ delay: i * 0.04 }}
                    className="group flex items-center gap-4 px-5 py-3.5 hover:bg-muted/20 transition-colors">

                    <div className="w-9 h-9 rounded-lg bg-violet-500/15 flex items-center justify-center shrink-0">
                      <FolderOpen className="w-4 h-4 text-violet-400" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{p.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        {p.hasDraw && (
                          <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full bg-violet-500/10 text-violet-400 font-medium">
                            <Layers className="w-2.5 h-2.5" /> Draw · {p.drawElementCount}
                          </span>
                        )}
                        {p.hasFlow && (
                          <span className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium">
                            <GitBranch className="w-2.5 h-2.5" /> Flowchart · {p.flowNodeCount}
                          </span>
                        )}
                        <span className="text-[10px] text-muted-foreground/60">{timeAgo(p.updatedAt)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => navigate(`/board?id=${p.id}`)}
                        className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-violet-400 transition-colors">
                        <Layers className="w-3 h-3" /> Draw
                      </button>
                      <button onClick={() => navigate(`/flowboard?id=${p.id}`)}
                        className="flex items-center gap-1.5 text-[11px] font-medium px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 transition-colors">
                        <GitBranch className="w-3 h-3" /> Flowchart
                      </button>
                      <button onClick={(e) => handleDelete(e, p.id)}
                        className="w-7 h-7 rounded-lg bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors opacity-0 group-hover:opacity-100">
                        <Trash2 className="w-3 h-3 text-red-400" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
          className="mt-8 flex items-center gap-2 text-xs text-muted-foreground">
          <GitBranch className="w-3.5 h-3.5" />
          <span>Board → Summarize → Frontend Builder → Backend Builder → Download ZIP</span>
        </motion.div>
      </div>
    </div>
  );
}
