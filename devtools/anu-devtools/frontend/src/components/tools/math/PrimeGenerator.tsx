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

const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i <= Math.sqrt(n); i += 2) {
    if (n % i === 0) return false;
  }
  return true;
};

const PrimeGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [start, setStart] = useState<string>('');
  const [end, setEnd] = useState<string>('');
  const [primes, setPrimes] = useState<number[]>([]);

  const generate = useCallback(() => {
    const s = parseInt(start);
    const e = parseInt(end);
    if (isNaN(s) || isNaN(e) || s < 0 || e < 0 || s > e) {
      toast({ title: "Error", description: "Invalid range", variant: "destructive" });
      return;
    }
    if (e - s > 100000) {
      toast({ title: "Warning", description: "Range too large, limiting to 100000", variant: "destructive" });
    }
    const result: number[] = [];
    for (let i = Math.max(s, 2); i <= Math.min(e, s + 100000); i++) {
      if (isPrime(i)) result.push(i);
    }
    setPrimes(result);
  }, [start, end, toast]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(primes.join(', ')); toast({ title: "Copied!", description: "Primes copied." }); }
    catch (error) { reportError(error as Error, 'PrimeGenerator.copy'); }
  }, [primes, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Prime Number Generator</h1><p className="text-sm text-muted-foreground">Generate prime numbers in a specified range</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Prime</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Start</Label><Input type="number" value={start} onChange={(e) => setStart(e.target.value)} placeholder="1" /></div>
        <div><Label>End</Label><Input type="number" value={end} onChange={(e) => setEnd(e.target.value)} placeholder="100" /></div>
        <Button onClick={generate} disabled={!start || !end} className="gap-2"><Hash className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => { setStart(''); setEnd(''); setPrimes([]); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {primes.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Prime Numbers ({primes.length})</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm">{primes.join(', ')}</div></ScrollArea></CardContent>
        </Card>
      )}
    </div>
  );
};

export default PrimeGenerator;