import { useAppStore, type Framework, type Database } from '@/store/useAppStore';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Server, DatabaseIcon } from 'lucide-react';

const frameworks: { value: Framework; label: string }[] = [
  { value: 'express', label: 'Node.js (Express)' },
  { value: 'fastify', label: 'Node.js (Fastify)' },
  { value: 'flask', label: 'Python (Flask)' },
  { value: 'django', label: 'Python (Django)' },
];

const databases: { value: Database; label: string }[] = [
  { value: 'mongodb', label: 'MongoDB' },
  { value: 'mysql', label: 'MySQL' },
  { value: 'postgresql', label: 'PostgreSQL' },
  { value: 'sqlite', label: 'SQLite' },
];

export default function StackToolbar() {
  const framework = useAppStore((s) => s.framework);
  const database = useAppStore((s) => s.database);
  const setFramework = useAppStore((s) => s.setFramework);
  const setDatabase = useAppStore((s) => s.setDatabase);

  return (
    <div className="flex items-center gap-4 px-4 py-2 border-b border-border bg-card/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <Server className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-medium">Framework:</span>
        <Select value={framework} onValueChange={(v) => setFramework(v as Framework)}>
          <SelectTrigger className="h-7 w-[170px] text-xs bg-muted border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {frameworks.map((f) => (
              <SelectItem key={f.value} value={f.value} className="text-xs">{f.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="w-px h-4 bg-border" />

      <div className="flex items-center gap-2">
        <DatabaseIcon className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-xs text-muted-foreground font-medium">Database:</span>
        <Select value={database} onValueChange={(v) => setDatabase(v as Database)}>
          <SelectTrigger className="h-7 w-[150px] text-xs bg-muted border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {databases.map((d) => (
              <SelectItem key={d.value} value={d.value} className="text-xs">{d.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <span className="text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-muted border border-border font-mono">
          {framework} + {database}
        </span>
      </div>
    </div>
  );
}
