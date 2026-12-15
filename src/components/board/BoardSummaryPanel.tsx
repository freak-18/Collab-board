import { useNavigate } from 'react-router-dom';
import { X, Sparkles, Copy, Check, ArrowRight, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import type { BoardSummary } from '@/lib/summarizeBoard';

interface Props {
  summary: BoardSummary;
  onClose: () => void;
}

export default function BoardSummaryPanel({ summary, onClose }: Props) {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(summary.frontendPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleUseInFrontend = () => {
    // Pass the prompt via sessionStorage so FrontendBuilder can pick it up
    sessionStorage.setItem('frontend_builder_prompt', summary.frontendPrompt);
    navigate('/frontend');
  };

  return (
    <div className="absolute right-0 top-0 h-full w-[340px] bg-card border-l border-border flex flex-col z-40 shadow-2xl">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <h2 className="text-sm font-semibold">Board Summary</h2>
        </div>
        <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={onClose}>
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Summary content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-2">Board Analysis</p>
          <div className="bg-muted/30 rounded-xl border border-border p-3">
            <pre className="text-xs text-foreground whitespace-pre-wrap font-sans leading-relaxed">
              {summary.description}
            </pre>
          </div>
        </div>

        {summary.frontendPrompt && (
          <div>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium mb-2">
              Frontend Builder Prompt
            </p>
            <div className="bg-violet-500/5 border border-violet-500/20 rounded-xl p-3 relative">
              <p className="text-xs text-foreground leading-relaxed pr-6">
                {summary.frontendPrompt}
              </p>
              <button
                onClick={handleCopy}
                className="absolute top-2 right-2 p-1 rounded hover:bg-muted/50 transition-colors"
                title="Copy prompt"
              >
                {copied
                  ? <Check className="w-3 h-3 text-emerald-500" />
                  : <Copy className="w-3 h-3 text-muted-foreground" />
                }
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5 px-1">
              This prompt is ready to paste into the Frontend Builder's description field.
            </p>
          </div>
        )}
      </div>

      {/* Actions */}
      {summary.frontendPrompt && (
        <div className="p-4 border-t border-border space-y-2 shrink-0">
          <Button
            className="w-full gap-2 bg-gradient-to-r from-violet-500 to-pink-500 text-white border-0 hover:opacity-90"
            onClick={handleUseInFrontend}
          >
            <ArrowRight className="w-3.5 h-3.5" />
            Use in Frontend Builder
          </Button>
          <Button variant="outline" className="w-full gap-2 text-xs" onClick={handleCopy}>
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied!' : 'Copy Prompt'}
          </Button>
        </div>
      )}
    </div>
  );
}
