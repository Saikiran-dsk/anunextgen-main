import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const factorial = (n: number): bigint => {
  let result = 1n;
  for (let i = 2n; i <= BigInt(n); i++) result *= i;
  return result;
};

const FactorialCalculator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');

  const calculate = useCallback(() => {
    if (!input) return;
    const num = parseInt(input);
    if (isNaN(num) || num < 0) {
      toast({ title: "Error", description: "Please enter a valid non-negative integer", variant: "destructive" });
      return;
    }
    if (num > 1000) {
      toast({ title: "Warning", description: "Large numbers may take time to calculate", variant: "destructive" });
    }
    try {
      setResult(factorial(num).toString());
    } catch (e) {
      reportError(e as Error, 'FactorialCalculator.calculate');
    }
  }, [input, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Factorial copied." }); }
    catch (error) { reportError(error as Error, 'FactorialCalculator.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Factorial Calculator</h1><p className="text-sm text-muted-foreground">Calculate factorial of a number (n!)</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Factorial</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Number (n)</Label><Input type="number" min="0" max="1000" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter a number (0-1000)..." /></div>
        <Button onClick={calculate} disabled={!input} className="gap-2"><Calculator className="h-4 w-4" /> Calculate</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>{input}! = {result.length > 20 ? result.slice(0, 20) + '...' : result}</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[150px] w-full rounded-md border"><div className="p-4 font-mono text-sm break-all">{result}</div></ScrollArea><div className="mt-2 text-sm text-muted-foreground">Total digits: {result.length}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default FactorialCalculator;