import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UuidGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [version, setVersion] = useState<string>('v4');
  const [count, setCount] = useState<number>(1);
  const [uppercase, setUppercase] = useState<boolean>(false);
  const [uuids, setUuids] = useState<string[]>([]);

  const generateUuid = useCallback(() => {
    const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
    return uppercase ? uuid.toUpperCase() : uuid;
  }, [uppercase]);

  const generate = useCallback(() => {
    try {
      const newUuids: string[] = [];
      for (let i = 0; i < count; i++) {
        newUuids.push(generateUuid());
      }
      setUuids(newUuids);
    } catch (e) {
      reportError(e as Error, 'UuidGenerator.generate');
      toast({ title: "Error", description: "Failed to generate UUIDs", variant: "destructive" });
    }
  }, [count, generateUuid, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(uuids.join('\n')); toast({ title: "Copied!", description: "UUIDs copied." }); }
    catch (error) { reportError(error as Error, 'UuidGenerator.copy'); }
  }, [uuids, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">UUID Generator</h1><p className="text-sm text-muted-foreground">Generate universally unique identifiers</p></div>
        <div className="flex gap-2"><Badge variant="outline">Hash & Crypto</Badge><Badge variant="secondary">UUID</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Version</Label><select value={version} onChange={(e) => setVersion(e.target.value)} className="border rounded px-3 py-2"><option value="v4">UUID v4 (Random)</option></select></div>
        <div><Label>Count</Label><Input type="number" min="1" max="100" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="w-24" /></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} /> Uppercase</label>
        <Button onClick={generate} className="gap-2"><Hash className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => setUuids([])} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {uuids.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Generated UUIDs ({uuids.length})</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy All</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm space-y-1">{uuids.map((uuid, i) => <div key={i}>{uuid}</div>)}</div></ScrollArea></CardContent>
        </Card>
      )}
    </div>
  );
};

export default UuidGenerator;