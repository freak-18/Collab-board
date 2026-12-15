import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileText, Search, Sparkles, LayoutGrid, GitBranch, Target, Calendar, Users, TrendingUp, Lightbulb } from 'lucide-react';
import { TEMPLATES } from '@/lib/boardTypes';

interface TemplateLibraryProps {
  onLoadTemplate: (templateId: string) => void;
}

const categories = [
  { id: 'all', name: 'All Templates', icon: LayoutGrid },
  { id: 'brainstorm', name: 'Brainstorming', icon: Lightbulb },
  { id: 'planning', name: 'Planning', icon: Calendar },
  { id: 'analysis', name: 'Analysis', icon: Target },
  { id: 'workflow', name: 'Workflow', icon: GitBranch },
  { id: 'team', name: 'Team', icon: Users },
  { id: 'strategy', name: 'Strategy', icon: TrendingUp },
];

const templateData = TEMPLATES.map(t => ({
  ...t,
  category: t.id === 'brainstorm' ? 'brainstorm' 
    : t.id === 'swot' ? 'analysis' 
    : t.id === 'kanban' ? 'workflow' 
    : t.id === 'flowchart' ? 'planning'
    : t.id === 'system-architecture' ? 'planning'
    : t.id === 'rest-api' ? 'planning'
    : t.id === 'database-schema' ? 'planning'
    : t.id === 'fullstack-mapping' ? 'planning'
    : 'planning',
  tags: t.id === 'brainstorm' ? ['ideation', 'creative'] 
    : t.id === 'swot' ? ['analysis', 'strategy'] 
    : t.id === 'kanban' ? ['agile', 'tasks'] 
    : t.id === 'flowchart' ? ['process', 'diagram']
    : t.id === 'system-architecture' ? ['architecture', 'technical']
    : t.id === 'rest-api' ? ['api', 'backend']
    : t.id === 'database-schema' ? ['database', 'schema']
    : t.id === 'fullstack-mapping' ? ['fullstack', 'mapping']
    : ['process', 'diagram'],
  thumbnail: `https://via.placeholder.com/300x200/1e293b/22d3ee?text=${t.name}`,
}));

export default function TemplateLibrary({ onLoadTemplate }: TemplateLibraryProps) {
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState<typeof templateData[0] | null>(null);

  const filteredTemplates = templateData.filter(t => {
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    const matchesSearch = t.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         t.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleUseTemplate = (templateId: string) => {
    onLoadTemplate(templateId);
    setOpen(false);
    setPreviewTemplate(null);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="h-8">
            <FileText className="w-4 h-4 mr-2" />
            Templates
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-5xl h-[80vh] p-0">
          <div className="flex h-full">
            {/* Sidebar */}
            <div className="w-48 border-r border-border bg-muted/30 p-4 space-y-2">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                Categories
              </div>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedCategory === cat.id
                      ? 'bg-primary text-primary-foreground'
                      : 'hover:bg-muted text-muted-foreground'
                  }`}
                >
                  <cat.icon className="w-4 h-4" />
                  {cat.name}
                </button>
              ))}
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col">
              <DialogHeader className="px-6 py-4 border-b border-border">
                <DialogTitle className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  Template Library
                </DialogTitle>
                <div className="relative mt-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search templates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </DialogHeader>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-4">
                  {filteredTemplates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => setPreviewTemplate(template)}
                      className="group relative rounded-lg border border-border bg-card overflow-hidden hover:border-primary transition-all hover:shadow-lg"
                    >
                      <div className="aspect-video bg-muted flex items-center justify-center relative overflow-hidden p-4">
                        <svg viewBox="0 0 400 250" className="w-full h-full">
                          {template.id === 'brainstorm' && (
                            <>
                              <rect x="50" y="20" width="300" height="40" fill="#60a5fa" rx="4" />
                              <rect x="20" y="100" width="100" height="100" fill="#fbbf24" rx="4" />
                              <rect x="150" y="100" width="100" height="100" fill="#f472b6" rx="4" />
                              <rect x="280" y="100" width="100" height="100" fill="#34d399" rx="4" />
                            </>
                          )}
                          {template.id === 'swot' && (
                            <>
                              <rect x="20" y="20" width="170" height="100" fill="#34d399" rx="4" />
                              <rect x="210" y="20" width="170" height="100" fill="#f87171" rx="4" />
                              <rect x="20" y="140" width="170" height="100" fill="#60a5fa" rx="4" />
                              <rect x="210" y="140" width="170" height="100" fill="#fb923c" rx="4" />
                            </>
                          )}
                          {template.id === 'kanban' && (
                            <>
                              <rect x="20" y="20" width="110" height="210" fill="#f87171" rx="4" />
                              <rect x="145" y="20" width="110" height="210" fill="#fbbf24" rx="4" />
                              <rect x="270" y="20" width="110" height="210" fill="#34d399" rx="4" />
                            </>
                          )}
                          {template.id === 'flowchart' && (
                            <>
                              <circle cx="200" cy="40" r="25" fill="#34d399" />
                              <rect x="160" y="100" width="80" height="40" fill="#60a5fa" rx="4" />
                              <path d="M 200 70 L 200 100" stroke="#666" strokeWidth="2" />
                              <path d="M 160 120 L 120 120 L 120 180 L 160 180 L 200 200 L 240 180 L 280 180 L 280 120 L 240 120 Z" fill="#fbbf24" />
                              <circle cx="200" cy="230" r="20" fill="#f87171" />
                              <path d="M 200 140 L 200 200" stroke="#666" strokeWidth="2" />
                            </>
                          )}
                          {template.id === 'system-architecture' && (
                            <>
                              <rect x="20" y="80" width="80" height="60" fill="#34d399" rx="4" />
                              <text x="60" y="115" textAnchor="middle" fill="#000" fontSize="10">Frontend</text>
                              <rect x="130" y="80" width="80" height="60" fill="#60a5fa" rx="4" />
                              <text x="170" y="115" textAnchor="middle" fill="#fff" fontSize="10">API</text>
                              <rect x="240" y="80" width="80" height="60" fill="#a78bfa" rx="4" />
                              <text x="280" y="115" textAnchor="middle" fill="#fff" fontSize="10">Backend</text>
                              <circle cx="170" cy="190" r="25" fill="#fbbf24" />
                              <text x="170" y="195" textAnchor="middle" fill="#000" fontSize="10">DB</text>
                              <path d="M 100 110 L 130 110" stroke="#666" strokeWidth="2" markerEnd="url(#arrow)" />
                              <path d="M 210 110 L 240 110" stroke="#666" strokeWidth="2" markerEnd="url(#arrow)" />
                              <path d="M 280 140 L 280 165 L 195 165" stroke="#666" strokeWidth="2" markerEnd="url(#arrow)" />
                              <defs>
                                <marker id="arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                                  <polygon points="0 0, 6 3, 0 6" fill="#666" />
                                </marker>
                              </defs>
                            </>
                          )}
                          {template.id === 'rest-api' && (
                            <>
                              <rect x="20" y="40" width="100" height="70" fill="#34d399" rx="4" />
                              <text x="70" y="60" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Users API</text>
                              <text x="70" y="75" textAnchor="middle" fill="#000" fontSize="7">GET /users</text>
                              <text x="70" y="85" textAnchor="middle" fill="#000" fontSize="7">POST /users</text>
                              <text x="70" y="95" textAnchor="middle" fill="#000" fontSize="7">PUT /users/:id</text>
                              <rect x="140" y="40" width="100" height="70" fill="#60a5fa" rx="4" />
                              <text x="190" y="60" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">Posts API</text>
                              <text x="190" y="75" textAnchor="middle" fill="#fff" fontSize="7">GET /posts</text>
                              <text x="190" y="85" textAnchor="middle" fill="#fff" fontSize="7">POST /posts</text>
                              <text x="190" y="95" textAnchor="middle" fill="#fff" fontSize="7">PUT /posts/:id</text>
                              <rect x="260" y="40" width="100" height="70" fill="#fbbf24" rx="4" />
                              <text x="310" y="60" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Auth API</text>
                              <text x="310" y="75" textAnchor="middle" fill="#000" fontSize="7">POST /login</text>
                              <text x="310" y="85" textAnchor="middle" fill="#000" fontSize="7">POST /register</text>
                              <text x="310" y="95" textAnchor="middle" fill="#000" fontSize="7">GET /me</text>
                              <rect x="80" y="140" width="220" height="30" fill="#f472b6" rx="4" />
                              <text x="190" y="160" textAnchor="middle" fill="#fff" fontSize="8">Response: &#123;data, error, status&#125;</text>
                            </>
                          )}
                          {template.id === 'database-schema' && (
                            <>
                              <rect x="20" y="40" width="100" height="80" fill="#34d399" rx="4" />
                              <text x="70" y="60" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Users</text>
                              <text x="70" y="75" textAnchor="middle" fill="#000" fontSize="7">id: UUID</text>
                              <text x="70" y="85" textAnchor="middle" fill="#000" fontSize="7">email: String</text>
                              <text x="70" y="95" textAnchor="middle" fill="#000" fontSize="7">password: Hash</text>
                              <rect x="140" y="40" width="100" height="80" fill="#60a5fa" rx="4" />
                              <text x="190" y="60" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold">Posts</text>
                              <text x="190" y="75" textAnchor="middle" fill="#fff" fontSize="7">id: UUID</text>
                              <text x="190" y="85" textAnchor="middle" fill="#fff" fontSize="7">userId: UUID</text>
                              <text x="190" y="95" textAnchor="middle" fill="#fff" fontSize="7">title: String</text>
                              <rect x="260" y="40" width="100" height="80" fill="#fbbf24" rx="4" />
                              <text x="310" y="60" textAnchor="middle" fill="#000" fontSize="9" fontWeight="bold">Comments</text>
                              <text x="310" y="75" textAnchor="middle" fill="#000" fontSize="7">id: UUID</text>
                              <text x="310" y="85" textAnchor="middle" fill="#000" fontSize="7">postId: UUID</text>
                              <text x="310" y="95" textAnchor="middle" fill="#000" fontSize="7">userId: UUID</text>
                              <path d="M 120 80 L 140 80" stroke="#666" strokeWidth="2" markerEnd="url(#arrow2)" />
                              <path d="M 240 80 L 260 80" stroke="#666" strokeWidth="2" markerEnd="url(#arrow2)" />
                              <defs>
                                <marker id="arrow2" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                                  <polygon points="0 0, 6 3, 0 6" fill="#666" />
                                </marker>
                              </defs>
                            </>
                          )}
                          {template.id === 'fullstack-mapping' && (
                            <>
                              <rect x="20" y="40" width="80" height="40" fill="#34d399" rx="4" />
                              <text x="60" y="65" textAnchor="middle" fill="#000" fontSize="8">Login Page</text>
                              <rect x="20" y="100" width="80" height="40" fill="#34d399" rx="4" />
                              <text x="60" y="125" textAnchor="middle" fill="#000" fontSize="8">Dashboard</text>
                              <rect x="140" y="40" width="80" height="40" fill="#60a5fa" rx="4" />
                              <text x="180" y="60" textAnchor="middle" fill="#fff" fontSize="7">/auth/login</text>
                              <rect x="140" y="100" width="80" height="40" fill="#60a5fa" rx="4" />
                              <text x="180" y="120" textAnchor="middle" fill="#fff" fontSize="7">/api/stats</text>
                              <circle cx="290" cy="90" r="30" fill="#fbbf24" />
                              <text x="290" y="95" textAnchor="middle" fill="#000" fontSize="8">DB</text>
                              <path d="M 100 60 L 140 60" stroke="#666" strokeWidth="2" markerEnd="url(#arrow3)" />
                              <path d="M 100 120 L 140 120" stroke="#666" strokeWidth="2" markerEnd="url(#arrow3)" />
                              <path d="M 220 60 L 260 75" stroke="#666" strokeWidth="2" markerEnd="url(#arrow3)" />
                              <path d="M 220 120 L 260 105" stroke="#666" strokeWidth="2" markerEnd="url(#arrow3)" />
                              <defs>
                                <marker id="arrow3" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                                  <polygon points="0 0, 6 3, 0 6" fill="#666" />
                                </marker>
                              </defs>
                            </>
                          )}
                        </svg>
                      </div>
                      <div className="p-3">
                        <h3 className="font-semibold text-sm mb-1 group-hover:text-primary transition-colors">
                          {template.name}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2">
                          {template.description}
                        </p>
                        <div className="flex gap-1 mt-2">
                          {template.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                {filteredTemplates.length === 0 && (
                  <div className="flex flex-col items-center justify-center h-64 text-muted-foreground">
                    <FileText className="w-12 h-12 mb-3 opacity-50" />
                    <p className="text-sm">No templates found</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Modal */}
      <Dialog open={!!previewTemplate} onOpenChange={() => setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.name}</DialogTitle>
          </DialogHeader>
          
          {previewTemplate && (
            <div className="space-y-4">
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden p-8">
                <svg viewBox="0 0 600 400" className="w-full h-full">
                  {previewTemplate.id === 'brainstorm' && (
                    <>
                      <rect x="100" y="30" width="400" height="60" fill="#60a5fa" rx="8" />
                      <text x="300" y="70" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold">Brainstorming Topic</text>
                      <rect x="50" y="150" width="140" height="140" fill="#fbbf24" rx="8" />
                      <text x="120" y="230" textAnchor="middle" fill="#000" fontSize="16">Ideas</text>
                      <rect x="230" y="150" width="140" height="140" fill="#f472b6" rx="8" />
                      <text x="300" y="230" textAnchor="middle" fill="#000" fontSize="16">Questions</text>
                      <rect x="410" y="150" width="140" height="140" fill="#34d399" rx="8" />
                      <text x="480" y="230" textAnchor="middle" fill="#000" fontSize="16">Actions</text>
                    </>
                  )}
                  {previewTemplate.id === 'swot' && (
                    <>
                      <rect x="50" y="50" width="240" height="140" fill="#34d399" rx="8" />
                      <text x="170" y="130" textAnchor="middle" fill="#000" fontSize="20" fontWeight="bold">Strengths</text>
                      <rect x="310" y="50" width="240" height="140" fill="#f87171" rx="8" />
                      <text x="430" y="130" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold">Weaknesses</text>
                      <rect x="50" y="210" width="240" height="140" fill="#60a5fa" rx="8" />
                      <text x="170" y="290" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="bold">Opportunities</text>
                      <rect x="310" y="210" width="240" height="140" fill="#fb923c" rx="8" />
                      <text x="430" y="290" textAnchor="middle" fill="#000" fontSize="20" fontWeight="bold">Threats</text>
                    </>
                  )}
                  {previewTemplate.id === 'kanban' && (
                    <>
                      <rect x="50" y="50" width="150" height="300" fill="#f87171" rx="8" />
                      <text x="125" y="90" textAnchor="middle" fill="#fff" fontSize="18" fontWeight="bold">To Do</text>
                      <rect x="225" y="50" width="150" height="300" fill="#fbbf24" rx="8" />
                      <text x="300" y="90" textAnchor="middle" fill="#000" fontSize="18" fontWeight="bold">In Progress</text>
                      <rect x="400" y="50" width="150" height="300" fill="#34d399" rx="8" />
                      <text x="475" y="90" textAnchor="middle" fill="#000" fontSize="18" fontWeight="bold">Done</text>
                    </>
                  )}
                  {previewTemplate.id === 'flowchart' && (
                    <>
                      <circle cx="300" cy="60" r="40" fill="#34d399" />
                      <text x="300" y="70" textAnchor="middle" fill="#000" fontSize="16" fontWeight="bold">Start</text>
                      <rect x="230" y="150" width="140" height="60" fill="#60a5fa" rx="8" />
                      <text x="300" y="185" textAnchor="middle" fill="#fff" fontSize="16">Process</text>
                      <path d="M 300 100 L 300 150" stroke="#666" strokeWidth="3" markerEnd="url(#arrowhead)" />
                      <path d="M 230 180 L 180 180 L 180 260 L 230 260 L 300 300 L 370 260 L 420 260 L 420 180 L 370 180 Z" fill="#fbbf24" />
                      <text x="300" y="265" textAnchor="middle" fill="#000" fontSize="16">Decision?</text>
                      <circle cx="300" cy="350" r="35" fill="#f87171" />
                      <text x="300" y="360" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="bold">End</text>
                      <path d="M 300 210 L 300 240" stroke="#666" strokeWidth="3" markerEnd="url(#arrowhead)" />
                      <path d="M 300 300 L 300 315" stroke="#666" strokeWidth="3" markerEnd="url(#arrowhead)" />
                      <defs>
                        <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
                          <polygon points="0 0, 10 3, 0 6" fill="#666" />
                        </marker>
                      </defs>
                    </>
                  )}
                </svg>
              </div>

              <div>
                <div className="flex gap-2 mb-3">
                  <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                    {categories.find(c => c.id === previewTemplate.category)?.name}
                  </span>
                  {previewTemplate.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-1 rounded-full bg-muted text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  {previewTemplate.description}
                </p>

                <div className="bg-muted/50 rounded-lg p-4 mb-4">
                  <h4 className="text-xs font-semibold mb-2">What's included:</h4>
                  <ul className="text-xs text-muted-foreground space-y-1">
                    <li>• {previewTemplate.state.elements.length} pre-configured elements</li>
                    <li>• {previewTemplate.state.connections.length} connections</li>
                    <li>• Ready-to-use layout</li>
                  </ul>
                </div>

                <Button
                  onClick={() => handleUseTemplate(previewTemplate.id)}
                  className="w-full"
                >
                  Use This Template
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
