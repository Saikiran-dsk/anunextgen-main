import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Download } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UuidGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [uuids, setUuids] = useState<string[]>([]);
  const [count, setCount] = useState<number>(1);
  const [version, setVersion] = useState<string>('v4');
  const [uppercase, setUppercase] = useState<boolean>(false);

  const generateUuid = useCallback(() => {
    const newUuids: string[] = [];
    for (let i = 0; i < count; i++) {
      let uuid = '';
      if (version === 'v4') {
        uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = Math.random() * 16 | 0;
          const v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      } else {
        // Simple v1-like UUID using timestamp
        const now = Date.now();
        uuid = 'xxxxxxxx-xxxx-1xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
          const r = (now + Math.random() * 16) % 16 | 0;
          const v = c === 'x' ? r : (r & 0x3 | 0x8);
          return v.toString(16);
        });
      }
      newUuids.push(uppercase ? uuid.toUpperCase() : uuid.toLowerCase());
    }
    setUuids(newUuids);
    toast({ title: "Generated!", description: `Generated ${newUuids.length} UUID(s)` });
  }, [count, version, uppercase, toast]);

  const copyAll = useCallback(async () => {
    if (uuids.length === 0) return;
    try { await navigator.clipboard.writeText(uuids.join('\n')); toast({ title: "Copied!", description: "UUIDs copied to clipboard." }); }
    catch (error) { reportError(error as Error, 'UuidGenerator.copy'); }
  }, [uuids, toast, reportError]);

  const downloadUuids = useCallback(() => {
    if (uuids.length === 0) return;
    const blob = new Blob([uuids.join('\n')], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `uuids-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "UUIDs downloaded." });
  }, [uuids, toast]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">UUID Generator</h1><p className="text-sm text-muted-foreground">Generate universally unique identifiers</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">UUID</Badge></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button onClick={generateUuid} className="gap-2"><RefreshCw className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={copyAll} disabled={uuids.length === 0} className="gap-2"><Copy className="h-4 w-4" /> Copy All</Button>
        <Button variant="outline" size="sm" onClick={downloadUuids} disabled={uuids.length === 0} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Generated UUIDs {uuids.length > 0 && <Badge variant="outline" className="ml-2">{uuids.length} UUIDs</Badge>}</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border"><div className="p-4 font-mono text-sm">
            {uuids.length > 0 ? uuids.map((uuid, i) => <div key={i} className="py-1 border-b last:border-0">{uuid}</div>) : <div className="text-muted-foreground">Click Generate to create UUIDs</div>}
          </div></ScrollArea></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Options</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>UUID Version</Label>
              <select value={version} onChange={(e) => setVersion(e.target.value)} className="w-full border rounded px-3 py-2"><option value="v4">UUID v4 (Random)</option><option value="v1">UUID v1 (Time-based)</option></select>
            </div>
            <div><Label>Count</Label><Input type="number" min="1" max="100" value={count} onChange={(e) => setCount(parseInt(e.target.value))} /></div>
            <div className="flex items-center space-x-2"><input type="checkbox" id="uppercase" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} /><Label htmlFor="uppercase">Uppercase</Label></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UuidGenerator;