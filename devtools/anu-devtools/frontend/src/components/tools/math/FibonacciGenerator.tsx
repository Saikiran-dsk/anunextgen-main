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

const FibonacciGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [count, setCount] = useState<string>('');
  const [sequence, setSequence] = useState<string[]>([]);

  const generate = useCallback(() => {
    const n = parseInt(count);
    if (isNaN(n) || n < 1 || n > 1000) {
      toast({ title: "Error", description: "Enter a count between 1 and 1000", variant: "destructive" });
      return;
    }
    const seq: bigint[] = [0n, 1n];
    for (let i = 2; i < n; i++) {
      seq.push(seq[i-1] + seq[i-2]);
    }
    setSequence(seq.slice(0, n).map(s => s.toString()));
  }, [count, toast]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(sequence.join(', ')); toast({ title: "Copied!", description: "Sequence copied." }); }
    catch (error) { reportError(error as Error, 'FibonacciGenerator.copy'); }
  }, [sequence, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Fibonacci Generator</h1><p className="text-sm text-muted-foreground">Generate Fibonacci sequence</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Fibonacci</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Count</Label><Input type="number" min="1" max="1000" value={count} onChange={(e) => setCount(e.target.value)} placeholder="10" /></div>
        <Button onClick={generate} disabled={!count} className="gap-2"><Hash className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => { setCount(''); setSequence([]); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {sequence.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Fibonacci Sequence ({sequence.length})</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm">{sequence.join(', ')}</div></ScrollArea></CardContent>
        </Card>
      )}
    </div>
  );
};

export default FibonacciGenerator;