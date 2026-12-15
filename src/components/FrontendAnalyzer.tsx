import { useRef, useState, useEffect } from 'react';
import { Code2, Upload, Sparkles, FileCode, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/useAppStore';
import { SAMPLE_FRONTEND_CODE } from '@/lib/sampleCode';

export default function FrontendAnalyzer() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const frontendCode = useAppStore((s) => s.frontendCode);
  const setFrontendCode = useAppStore((s) => s.setFrontendCode);
  const analyze = useAppStore((s) => s.analyze);
  const analysisStats = useAppStore((s) => s.analysisStats);
  const generatedFrontendFiles = useAppStore((s) => s.generatedFrontendFiles);

  // Auto-populate textarea when files arrive from FrontendBuilder
  useEffect(() => {
    if (generatedFrontendFiles.length === 0) return;
    const combined = generatedFrontendFiles
      .map(f => `// ===== ${f.path} =====\n${f.code}`)
      .join('\n\n');
    setFrontendCode(combined);
  }, [generatedFrontendFiles, setFrontendCode]);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => setFrontendCode(e.target?.result as string);
    reader.readAsText(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-panel-header">
        <div className="flex items-center gap-2">
          <Code2 className="w-4 h-4 text-primary" />
          <h2 className="text-sm font-semibold text-foreground">Frontend Analyzer</h2>
        </div>
        <div className="flex items-center gap-1">
          {generatedFrontendFiles.length > 0 && (
            <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 font-medium">
              <Layers className="w-2.5 h-2.5" />{generatedFrontendFiles.length} files loaded
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setFrontendCode(SAMPLE_FRONTEND_CODE)}
            className="text-xs text-muted-foreground hover:text-primary"
          >
            <FileCode className="w-3 h-3 mr-1" /> Load Sample
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-3 gap-3 overflow-hidden">
        <div
          className={`relative flex-1 rounded-md border transition-colors ${dragging ? 'border-primary bg-primary/5' : 'border-border'}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <textarea
            className="w-full h-full bg-transparent text-sm font-mono text-foreground p-3 resize-none focus:outline-none placeholder:text-muted-foreground/50"
            placeholder="Paste your React/Vue/HTML frontend code here or drag a file...&#10;&#10;The analyzer will detect:&#10;• Forms and input fields&#10;• API endpoints (fetch/axios calls)&#10;• Data models&#10;&#10;Then generate a visual backend diagram + code."
            value={frontendCode}
            onChange={(e) => setFrontendCode(e.target.value)}
            spellCheck={false}
          />
          {!frontendCode && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <Upload className="w-8 h-8 text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground/40">Drop a .jsx/.tsx/.html file or paste code</p>
            </div>
          )}
        </div>

        <input
          ref={fileRef}
          type="file"
          accept=".tsx,.jsx,.html,.js,.vue"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 text-xs"
            onClick={() => fileRef.current?.click()}
          >
            <Upload className="w-3 h-3 mr-1" /> Upload File
          </Button>
          <Button
            size="sm"
            className="flex-1 text-xs bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
            onClick={analyze}
            disabled={!frontendCode}
          >
            <Sparkles className="w-3 h-3 mr-1" /> Analyze & Build
          </Button>
        </div>

        {analysisStats && (
          <div className="rounded-md border border-border bg-muted/50 p-3 animate-fade-in">
            <p className="text-xs font-semibold text-primary mb-2">Analysis Complete</p>
            <div className="grid grid-cols-3 gap-2">
              <Stat label="Forms" value={analysisStats.forms} />
              <Stat label="Endpoints" value={analysisStats.endpoints} />
              <Stat label="Fields" value={analysisStats.fields} />
            </div>
            <p className="text-[10px] text-muted-foreground mt-2">
              Visual diagram updated → backend code generated in Live Code panel
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center p-2 rounded bg-card border border-border">
      <p className="text-lg font-bold text-foreground">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
    </div>
  );
}
