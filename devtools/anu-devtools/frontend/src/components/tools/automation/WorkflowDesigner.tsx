import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, Play, ArrowDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const WorkflowDesigner: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [steps, setSteps] = useState<{ id: number; name: string; type: string; config: string }[]>([]);
  const [nextId, setNextId] = useState<number>(1);

  const stepTypes = [
    { value: 'trigger', label: 'Trigger' },
    { value: 'action', label: 'Action' },
    { value: 'condition', label: 'Condition' },
    { value: 'delay', label: 'Delay' },
    { value: 'loop', label: 'Loop' },
    { value: 'end', label: 'End' }
  ];

  const addStep = useCallback(() => {
    setSteps([...steps, { id: nextId, name: `Step ${nextId}`, type: 'action', config: '' }]);
    setNextId(nextId + 1);
  }, [steps, nextId]);

  const removeStep = useCallback((id: number) => {
    setSteps(steps.filter(s => s.id !== id));
  }, [steps]);

  const updateStep = useCallback((id: number, field: string, value: string) => {
    setSteps(steps.map(s => s.id === id ? { ...s, [field]: value } : s));
  }, [steps]);

  const exportWorkflow = useCallback(async () => {
    if (steps.length === 0) {
      toast({ title: "Error", description: "No steps to export", variant: "destructive" });
      return;
    }
    const workflow = { name: 'My Workflow', version: '1.0', steps: steps };
    try { await navigator.clipboard.writeText(JSON.stringify(workflow, null, 2)); toast({ title: "Copied!", description: "Workflow JSON copied." }); }
    catch (error) { reportError(error as Error, 'WorkflowDesigner.export'); }
  }, [steps, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Workflow Designer</h1><p className="text-sm text-muted-foreground">Design automation workflows visually</p></div>
        <div className="flex gap-2"><Badge variant="outline">Automation</Badge><Badge variant="secondary">Workflow</Badge></div>
      </div>
      <div className="flex gap-4 items-center">
        <Button onClick={addStep} className="gap-2"><Plus className="h-4 w-4" /> Add Step</Button>
        <Button onClick={exportWorkflow} disabled={steps.length === 0} className="gap-2"><Copy className="h-4 w-4" /> Export JSON</Button>
        <Button variant="outline" size="sm" onClick={() => { setSteps([]); setNextId(1); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="space-y-2">
        {steps.length === 0 && <div className="text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">No steps added. Click "Add Step" to start building your workflow.</div>}
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center gap-4">
            {index > 0 && <ArrowDown className="h-6 w-6 text-muted-foreground" />}
            <Card className="flex-1"><CardContent className="pt-4"><div className="flex gap-4 items-center">
              <select value={step.type} onChange={(e) => updateStep(step.id, 'type', e.target.value)} className="border rounded px-3 py-2"><option value="trigger">Trigger</option><option value="action">Action</option><option value="condition">Condition</option><option value="delay">Delay</option><option value="loop">Loop</option><option value="end">End</option></select>
              <Input value={step.name} onChange={(e) => updateStep(step.id, 'name', e.target.value)} placeholder="Step name..." className="flex-1" />
              <Input value={step.config} onChange={(e) => updateStep(step.id, 'config', e.target.value)} placeholder="Configuration (optional)..." className="flex-1" />
              <Button variant="outline" size="sm" onClick={() => removeStep(step.id)}><Trash2 className="h-4 w-4" /></Button>
            </div></CardContent></Card>
          </div>
        ))}
      </div>
    </div>
  );
};

export default WorkflowDesigner;