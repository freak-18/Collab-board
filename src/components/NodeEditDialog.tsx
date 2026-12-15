import { useAppStore } from '@/store/useAppStore';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useEffect } from 'react';
import { Trash2, Plus } from 'lucide-react';

export default function NodeEditDialog() {
  const selectedNodeId = useAppStore((s) => s.selectedNodeId);
  const nodes = useAppStore((s) => s.nodes);
  const setSelectedNodeId = useAppStore((s) => s.setSelectedNodeId);
  const updateNodeData = useAppStore((s) => s.updateNodeData);

  const node = nodes.find((n) => n.id === selectedNodeId);
  const [localData, setLocalData] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (node) setLocalData({ ...node.data } as Record<string, unknown>);
  }, [node]);

  if (!node) return null;

  const handleSave = () => {
    if (selectedNodeId) {
      updateNodeData(selectedNodeId, localData);
      setSelectedNodeId(null);
    }
  };

  const renderFields = () => {
    switch (node.type) {
      case 'routeNode':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-xs">HTTP Method</Label>
              <Select
                value={(localData.method as string) || 'GET'}
                onValueChange={(v) => setLocalData({ ...localData, method: v })}
              >
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].map((m) => (
                    <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Path</Label>
              <Input
                className="h-8 text-xs font-mono"
                value={(localData.path as string) || ''}
                onChange={(e) => setLocalData({ ...localData, path: e.target.value })}
              />
            </div>
          </>
        );

      case 'modelNode': {
        const fields = (localData.fields as { name: string; type: string }[]) || [];
        return (
          <>
            <div className="space-y-2">
              <Label className="text-xs">Model Name</Label>
              <Input
                className="h-8 text-xs"
                value={(localData.name as string) || ''}
                onChange={(e) => setLocalData({ ...localData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Fields</Label>
              {fields.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    className="h-7 text-xs flex-1"
                    placeholder="Field name"
                    value={f.name}
                    onChange={(e) => {
                      const updated = [...fields];
                      updated[i] = { ...updated[i], name: e.target.value };
                      setLocalData({ ...localData, fields: updated });
                    }}
                  />
                  <Select
                    value={f.type}
                    onValueChange={(v) => {
                      const updated = [...fields];
                      updated[i] = { ...updated[i], type: v };
                      setLocalData({ ...localData, fields: updated });
                    }}
                  >
                    <SelectTrigger className="h-7 w-24 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['text', 'email', 'number', 'password', 'date', 'checkbox'].map((t) => (
                        <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 w-7 p-0 text-destructive"
                    onClick={() => {
                      const updated = fields.filter((_, j) => j !== i);
                      setLocalData({ ...localData, fields: updated });
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="w-full text-xs h-7"
                onClick={() => setLocalData({ ...localData, fields: [...fields, { name: '', type: 'text' }] })}
              >
                <Plus className="w-3 h-3 mr-1" /> Add Field
              </Button>
            </div>
          </>
        );
      }

      case 'validationNode': {
        const vFields = (localData.fields as string[]) || [];
        return (
          <div className="space-y-2">
            <Label className="text-xs">Required Fields (comma-separated)</Label>
            <Input
              className="h-8 text-xs font-mono"
              value={vFields.join(', ')}
              onChange={(e) =>
                setLocalData({
                  ...localData,
                  fields: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
            />
          </div>
        );
      }

      case 'responseNode':
        return (
          <div className="space-y-2">
            <Label className="text-xs">Status Code</Label>
            <Input
              className="h-8 text-xs font-mono"
              type="number"
              value={(localData.status as number) || 200}
              onChange={(e) => setLocalData({ ...localData, status: parseInt(e.target.value) || 200 })}
            />
          </div>
        );

      case 'controllerNode':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-xs">Controller Name</Label>
              <Input
                className="h-8 text-xs"
                value={(localData.name as string) || ''}
                onChange={(e) => setLocalData({ ...localData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Description</Label>
              <Input
                className="h-8 text-xs"
                value={(localData.description as string) || ''}
                onChange={(e) => setLocalData({ ...localData, description: e.target.value })}
              />
            </div>
          </>
        );

      case 'conditionNode':
        return (
          <div className="space-y-2">
            <Label className="text-xs">Condition</Label>
            <Input
              className="h-8 text-xs font-mono"
              value={(localData.condition as string) || ''}
              onChange={(e) => setLocalData({ ...localData, condition: e.target.value })}
              placeholder="e.g. user.role === 'admin'"
            />
          </div>
        );

      case 'dbOperationNode':
        return (
          <>
            <div className="space-y-2">
              <Label className="text-xs">Operation</Label>
              <Select
                value={(localData.operation as string) || 'create'}
                onValueChange={(v) => setLocalData({ ...localData, operation: v })}
              >
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['create', 'read', 'update', 'delete'].map((op) => (
                    <SelectItem key={op} value={op} className="text-xs">{op.toUpperCase()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Model</Label>
              <Input
                className="h-8 text-xs"
                value={(localData.model as string) || ''}
                onChange={(e) => setLocalData({ ...localData, model: e.target.value })}
              />
            </div>
          </>
        );

      default:
        return <p className="text-xs text-muted-foreground">No editable properties.</p>;
    }
  };

  const nodeTypeLabel: Record<string, string> = {
    routeNode: 'Route',
    modelNode: 'Model',
    validationNode: 'Validation',
    responseNode: 'Response',
    controllerNode: 'Controller',
    conditionNode: 'If Condition',
    dbOperationNode: 'DB Operation',
  };

  return (
    <Dialog open={!!selectedNodeId} onOpenChange={(open) => !open && setSelectedNodeId(null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-sm">Edit {nodeTypeLabel[node.type || ''] || 'Node'} Block</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {renderFields()}
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelectedNodeId(null)}>Cancel</Button>
          <Button size="sm" onClick={handleSave}>Save Changes</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
