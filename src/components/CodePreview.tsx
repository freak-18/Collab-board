import Editor from '@monaco-editor/react';
import { Download, Terminal, Copy, Check, FileCode, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { exportCodeAsZip } from '@/lib/exportCode';

export default function CodePreview() {
  const code = useAppStore((s) => s.generatedCode);
  const framework = useAppStore((s) => s.framework);
  const database = useAppStore((s) => s.database);
  const [copied, setCopied] = useState(false);

  const isPython = framework === 'flask' || framework === 'django';
  const lang = isPython ? 'python' : 'javascript';

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadFull = () => {
    const ext = isPython ? 'py' : 'js';
    handleDownload(code, `server.${ext}`);
  };

  const generatedFrontendFiles = useAppStore((s) => s.generatedFrontendFiles);

  const handleDownloadZip = async () => {
    await exportCodeAsZip(code, framework, database, generatedFrontendFiles);
  };

  // Extract just routes section from code
  const handleDownloadRoutes = () => {
    const lines = code.split('\n');
    const routeStart = lines.findIndex((l) => l.includes('Routes'));
    const routeEnd = lines.findIndex((l, i) => i > routeStart && (l.includes('Error') || l.includes('Start') || l.includes('if __name__')));
    const routeCode = routeStart >= 0
      ? lines.slice(routeStart, routeEnd > 0 ? routeEnd : undefined).join('\n')
      : code;
    const ext = isPython ? 'py' : 'js';
    handleDownload(routeCode, `routes.${ext}`);
  };

  const handleDownloadModels = () => {
    const lines = code.split('\n');
    const modelStart = lines.findIndex((l) => l.includes('Models'));
    const modelEnd = lines.findIndex((l, i) => i > modelStart && l.includes('Routes'));
    const modelCode = modelStart >= 0
      ? lines.slice(modelStart, modelEnd > 0 ? modelEnd : undefined).join('\n')
      : code;
    const ext = isPython ? 'py' : 'js';
    handleDownload(modelCode, `models.${ext}`);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-panel-header">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Live Code</h2>
        </div>
        <span className="text-[10px] text-muted-foreground font-mono px-2 py-0.5 rounded bg-muted border border-border">
          {lang}
        </span>
      </div>

      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={lang}
          value={code}
          theme="vs-dark"
          options={{
            readOnly: true,
            minimap: { enabled: false },
            fontSize: 12,
            fontFamily: "'JetBrains Mono', monospace",
            scrollBeyondLastLine: false,
            padding: { top: 12 },
            lineNumbers: 'on',
            renderLineHighlight: 'none',
            overviewRulerBorder: false,
            hideCursorInOverviewRuler: true,
          }}
        />
      </div>

      <div className="p-3 border-t border-border bg-panel-header space-y-2">
        <div className="flex gap-2">
          <Button size="sm" className="flex-1 text-xs" onClick={handleCopy} disabled={!code}>
            {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
            {copied ? 'Copied!' : 'Copy Code'}
          </Button>
          <Button size="sm" className="flex-1 text-xs bg-primary text-primary-foreground hover:bg-primary/90 glow-primary" onClick={handleDownloadZip} disabled={!code}>
            <Package className="w-3 h-3 mr-1" /> Download ZIP
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={handleDownloadRoutes} disabled={!code}>
            <FileCode className="w-3 h-3 mr-1" /> Routes Only
          </Button>
          <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={handleDownloadModels} disabled={!code}>
            <FileCode className="w-3 h-3 mr-1" /> Models Only
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadFull} disabled={!code}>
            <Download className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
