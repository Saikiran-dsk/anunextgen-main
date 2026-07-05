import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Activity } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PingTest: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const [url, setUrl] = useState<string>('');
  const [results, setResults] = useState<Array<{ time: string; status: number | string; size?: number }>>([]);
  const [running, setRunning] = useState<boolean>(false);
  const [count, setCount] = useState<number>(4);

  const runPing = useCallback(async () => {
    if (!url) return;
    setRunning(true);
    setResults([]);
    
    for (let i = 0; i < count; i++) {
      const startTime = performance.now();
      try {
        const response = await fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-cache' });
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(1);
        setResults(prev => [...prev, { time: `${duration} ms`, status: response.status || 'OK', size: response.headers.get('content-length') ? parseInt(response.headers.get('content-length')!) : undefined }]);
      } catch (e) {
        const endTime = performance.now();
        const duration = (endTime - startTime).toFixed(1);
        setResults(prev => [...prev, { time: `${duration} ms`, status: 'Error' }]);
      }
      if (i < count - 1) await new Promise(r => setTimeout(r, 1000));
    }
    
    setRunning(false);
    toast({ title: "Ping Complete", description: `Completed ${count} requests` });
  }, [url, count, toast]);

  const avgTime = results.length > 0 ? (results.reduce((sum, r) => sum + parseFloat(r.time), 0) / results.length).toFixed(1) : '0';

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Ping Test</h1><p className="text-sm text-muted-foreground">Test connectivity and latency to a URL</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">Ping</Badge></div>
      </div>
      <div className="flex gap-2 items-end">
        <div className="flex-1"><Label>URL to Ping</Label><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com" /></div>
        <div><Label>Count</Label><Input type="number" min="1" max="10" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="w-20" /></div>
        <Button onClick={runPing} disabled={running} className="gap-2"><Activity className="h-4 w-4" /> {running ? 'Pinging...' : 'Ping'}</Button>
      </div>
      <div className="grid grid-cols-4 gap-4">
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{results.length}</div><div className="text-sm text-muted-foreground">Requests</div></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{results.filter(r => r.status !== 'Error').length}</div><div className="text-sm text-muted-foreground">Successful</div></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{avgTime} ms</div><div className="text-sm text-muted-foreground">Avg Time</div></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{results.length > 0 ? `${Math.round((results.filter(r => r.status !== 'Error').length / results.length) * 100)}%` : '-'}</div><div className="text-sm text-muted-foreground">Success Rate</div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Ping Results</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[200px] w-full rounded-md border">
          {results.length > 0 ? (
            <table className="w-full text-sm">
              <thead><tr className="bg-muted"><th className="p-2 text-left">Request</th><th className="p-2 text-left">Status</th><th className="p-2 text-left">Time</th><th className="p-2 text-left">Size</th></tr></thead>
              <tbody>{results.map((r, i) => (<tr key={i} className="border-b"><td className="p-2">#{i + 1}</td><td className="p-2">{r.status}</td><td className="p-2 font-mono">{r.time}</td><td className="p-2">{r.size ? `${(r.size / 1024).toFixed(1)} KB` : '-'}</td></tr>))}</tbody>
            </table>
          ) : <div className="h-[200px] flex items-center justify-center text-muted-foreground">Enter a URL and click Ping</div>}
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default PingTest;