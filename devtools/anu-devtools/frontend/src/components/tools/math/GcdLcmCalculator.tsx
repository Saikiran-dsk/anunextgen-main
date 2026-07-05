import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Calculator } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
const lcm = (a: number, b: number): number => Math.abs(a * b) / gcd(a, b);

const GcdLcmCalculator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [num1, setNum1] = useState<string>('');
  const [num2, setNum2] = useState<string>('');
  const [results, setResults] = useState<{ gcd: number; lcm: number } | null>(null);

  const calculate = useCallback(() => {
    const n1 = parseInt(num1);
    const n2 = parseInt(num2);
    if (isNaN(n1) || isNaN(n2) || n1 <= 0 || n2 <= 0) {
      toast({ title: "Error", description: "Enter valid positive integers", variant: "destructive" });
      return;
    }
    setResults({ gcd: gcd(n1, n2), lcm: lcm(n1, n2) });
  }, [num1, num2, toast]);

  const copyOutput = useCallback(async () => {
    if (!results) return;
    try { await navigator.clipboard.writeText(`GCD: ${results.gcd}\nLCM: ${results.lcm}`); toast({ title: "Copied!", description: "Results copied." }); }
    catch (error) { reportError(error as Error, 'GcdLcmCalculator.copy'); }
  }, [results, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">GCD/LCM Calculator</h1><p className="text-sm text-muted-foreground">Calculate Greatest Common Divisor and Least Common Multiple</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">GCD/LCM</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Number 1</Label><Input type="number" value={num1} onChange={(e) => setNum1(e.target.value)} placeholder="12" /></div>
        <div className="flex-1"><Label>Number 2</Label><Input type="number" value={num2} onChange={(e) => setNum2(e.target.value)} placeholder="18" /></div>
        <Button onClick={calculate} disabled={!num1 || !num2} className="gap-2"><Calculator className="h-4 w-4" /> Calculate</Button>
        <Button variant="outline" size="sm" onClick={() => { setNum1(''); setNum2(''); setResults(null); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {results && (
        <div className="grid grid-cols-2 gap-4">
          <Card><CardHeader><CardTitle className="text-sm">GCD (Greatest Common Divisor)</CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-2xl text-center">{results.gcd}</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">LCM (Least Common Multiple)</CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-2xl text-center">{results.lcm}</div></CardContent></Card>
        </div>
      )}
    </div>
  );
};

export default GcdLcmCalculator;