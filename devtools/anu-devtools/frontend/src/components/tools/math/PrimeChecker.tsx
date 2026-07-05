import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CheckCircle, XCircle } from 'lucide-react';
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

const getFactors = (n: number): number[] => {
  const factors: number[] = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) factors.push(i);
  }
  return factors;
};

const PrimeChecker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<{ isPrime: boolean; factors: number[] } | null>(null);

  const check = useCallback(() => {
    if (!input) return;
    const num = parseInt(input);
    if (isNaN(num) || num < 0) {
      toast({ title: "Error", description: "Please enter a valid positive integer", variant: "destructive" });
      return;
    }
    setResult({ isPrime: isPrime(num), factors: getFactors(num) });
  }, [input, toast]);

  const copyOutput = useCallback(async () => {
    if (!result) return;
    const text = `Is Prime: ${result.isPrime}\nFactors: ${result.factors.join(', ')}`;
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Results copied." }); }
    catch (error) { reportError(error as Error, 'PrimeChecker.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Prime Number Checker</h1><p className="text-sm text-muted-foreground">Check if a number is prime and get its factors</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Prime</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Number</Label><Input type="number" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter a number..." /></div>
        <Button onClick={check} disabled={!input} className="gap-2"><CheckCircle className="h-4 w-4" /> Check</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResult(null); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Results</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className={`flex items-center gap-3 p-4 rounded-lg ${result.isPrime ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
              {result.isPrime ? <CheckCircle className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
              <span className="text-xl font-semibold">{result.isPrime ? 'Prime Number!' : 'Not a Prime Number'}</span>
            </div>
            <div><div className="text-sm text-muted-foreground mb-2">Factors ({result.factors.length})</div><div className="p-3 bg-muted rounded font-mono text-sm">{result.factors.join(', ')}</div></div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PrimeChecker;