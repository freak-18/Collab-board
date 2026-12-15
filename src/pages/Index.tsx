import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import FrontendAnalyzer from '@/components/FrontendAnalyzer';
import BackendBuilder from '@/components/BackendBuilder';
import CodePreview from '@/components/CodePreview';
import StackToolbar from '@/components/StackToolbar';
import NodeEditDialog from '@/components/NodeEditDialog';
import UserMenu from '@/components/UserMenu';
import { useAppStore } from '@/store/useAppStore';
import CubeLogo from '@/components/CubeLogo';

const Index = () => {
  const navigate = useNavigate();
  const analyze = useAppStore((s) => s.analyze);
  const nodes = useAppStore((s) => s.nodes);
  const edges = useAppStore((s) => s.edges);

  useEffect(() => {
    analyze();
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => navigate('/')}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div style={{ overflow: 'visible' }}><CubeLogo size={24} /></div>
          <div>
            <h1 className="text-sm font-bold text-foreground tracking-tight">Collab Board</h1>
            <p className="text-[10px] text-muted-foreground">Paste frontend code → Visual diagram → Backend + ZIP</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-muted-foreground px-2 py-1 rounded bg-muted border border-border font-mono">v2.0</span>
          <UserMenu />
        </div>
      </header>

      {/* Stack Toolbar */}
      <StackToolbar />

      {/* Three-Panel Layout */}
      <div className="flex-1 flex overflow-hidden">
        <div className="w-[320px] min-w-[280px] border-r border-border flex-shrink-0">
          <FrontendAnalyzer />
        </div>
        <div className="flex-1 min-w-0">
          <BackendBuilder
            key={`${nodes.length}-${edges.length}`}
            initialNodes={nodes}
            initialEdges={edges}
          />
        </div>
        <div className="w-[400px] min-w-[320px] border-l border-border flex-shrink-0">
          <CodePreview />
        </div>
      </div>

      <NodeEditDialog />
    </div>
  );
};

export default Index;
