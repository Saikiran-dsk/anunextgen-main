import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const SchedulerTool: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [schedules, setSchedules] = useState<{ id: number; name: string; cron: string; description: string }[]>([]);
  const [nextId, setNextId] = useState<number>(1);

  const addSchedule = useCallback(() => {
    setSchedules([...schedules, { id: nextId, name: `Task ${nextId}`, cron: '0 * * * *', description: '' }]);
    setNextId(nextId + 1);
  }, [schedules, nextId]);

  const removeSchedule = useCallback((id: number) => {
    setSchedules(schedules.filter(s => s.id !== id));
  }, [schedules]);

  const updateSchedule = useCallback((id: number, field: string, value: string) => {
    setSchedules(schedules.map(s => s.id === id ? { ...s, [field]: value } : s));
  }, [schedules]);

  const exportSchedules = useCallback(async () => {
    if (schedules.length === 0) {
      toast({ title: "Error", description: "No schedules to export", variant: "destructive" });
      return;
    }
    const text = schedules.map(s => `${s.name}:\n  Cron: ${s.cron}\n  Description: ${s.description || 'N/A'}`).join('\n\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Schedules copied." }); }
    catch (error) { reportError(error as Error, 'SchedulerTool.export'); }
  }, [schedules, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Task Scheduler</h1><p className="text-sm text-muted-foreground">Create and manage cron schedules</p></div>
        <div className="flex gap-2"><Badge variant="outline">Automation</Badge><Badge variant="secondary">Scheduler</Badge></div>
      </div>
      <div className="flex gap-4 items-center">
        <Button onClick={addSchedule} className="gap-2"><Plus className="h-4 w-4" /> Add Schedule</Button>
        <Button onClick={exportSchedules} disabled={schedules.length === 0} className="gap-2"><Copy className="h-4 w-4" /> Export</Button>
        <Button variant="outline" size="sm" onClick={() => { setSchedules([]); setNextId(1); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <Label>Schedules</Label>
          <ScrollArea className="h-[400px]">
            {schedules.length === 0 ? <div className="text-center py-12 text-muted-foreground">No schedules added.</div> :
              schedules.map(schedule => (
                <Card key={schedule.id} className="mb-4"><CardContent className="pt-4 space-y-3">
                  <Input value={schedule.name} onChange={(e) => updateSchedule(schedule.id, 'name', e.target.value)} placeholder="Task name..." />
                  <Input value={schedule.cron} onChange={(e) => updateSchedule(schedule.id, 'cron', e.target.value)} placeholder="0 * * * *" className="font-mono" />
                  <Input value={schedule.description} onChange={(e) => updateSchedule(schedule.id, 'description', e.target.value)} placeholder="Description (optional)..." />
                  <div className="flex justify-end"><Button variant="outline" size="sm" onClick={() => removeSchedule(schedule.id)}><Trash2 className="h-4 w-4" /></Button></div>
                </CardContent></Card>
              ))
            }
          </ScrollArea>
        </div>
        <div className="space-y-4">
          <Label>Cron Reference</Label>
          <Card><CardContent className="pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span className="font-mono">* * * * *</}</span><span className="text-muted-foreground">Every minute</span></div>
            <div className="flex justify-between"><span className="font-mono">0 * * * *</span><span className="text-muted-foreground">Every hour</span></div>
            <div className="flex justify-between"><span className="font-mono">0 0 * * *</span><span className="text-muted-foreground">Daily at midnight</span></div>
            <div className="flex justify-between"><span className="font-mono">0 9 * * 1</span><span className="text-muted-foreground">Every Monday at 9am</span></div>
            <div className="flex justify-between"><span className="font-mono">*/5 * * * *</span><span className="text-muted-foreground">Every 5 minutes</span></div>
            <div className="flex justify-between"><span className="font-mono">0 0 1 * *</span><span className="text-muted-foreground">First day of month</span></div>
          </CardContent></Card>
        </div>
      </div>
    </div>
  );
};

export default SchedulerTool;