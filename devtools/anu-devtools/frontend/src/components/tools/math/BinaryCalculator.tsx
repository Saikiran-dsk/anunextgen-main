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

const BinaryCalculator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [num1, setNum1] = useState<string>('');
  const [num2, setNum2] = useState<string>('');
  const [operation, setOperation] = useState<string>('add');
  const [result, setResult] = useState<string>('');

  const calculate = useCallback(() => {
    if (!num1 || !num2) return;
    try {
      const n1 = parseInt(num1, 2);
      const n2 = parseInt(num2, 2);
      if (isNaN(n1) || isNaN(n2)) {
        toast({ title: "Error", description: "Invalid binary numbers", variant: "destructive" });
        return;
      }
      let res = 0;
      switch (operation) {
        case 'add': res = n1 + n2; break;
        case 'sub': res = n1 - n2; break;
        case 'mul': res = n1 * n2; break;
        case 'div': res = n2 !== 0 ? Math.floor(n1 / n2) : 0; break;
        case 'and': res = n1 & n2; break;
        case 'or': res = n1 | n2; break;
        case 'xor': res = n1 ^ n2; break;
      }
      setResult(res.toString(2));
    } catch (e) {
      reportError(e as Error, 'BinaryCalculator.calculate');
    }
  }, [num1, num2, operation, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Result copied." }); }
    catch (error) { reportError(error as Error, 'BinaryCalculator.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Binary Calculator</h1><p className="text-sm text-muted-foreground">Perform arithmetic operations on binary numbers</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Binary</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Num 1 (Binary)</Label><Input value={num1} onChange={(e) => setNum1(e.target.value.replace(/[^01]/g, ''))} placeholder="1010" /></div>
        <div><Label>Operation</Label><select value={operation} onChange={(e) => setOperation(e.target.value)} className="border rounded px-3 py-2"><option value="add">+ (ADD)</option><option value="sub">- (SUB)</option><option value="mul">×</option><option value="div">÷</option><option value="and">AND</option><option value="or">OR</option><option value="xor">XOR</option></select></div>
        <div><Label>Num 2 (Binary)</Label><Input value={num2} onChange={(e) => setNum2(e.target.value.replace(/[^01]/g, ''))} placeholder="1100" /></div>
        <Button onClick={calculate} disabled={!num1 || !num2} className="gap-2"><Calculator className="h-4 w-4" /> Calculate</Button>
        <Button variant="outline" size="sm" onClick={() => { setNum1(''); setNum2(''); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Result</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <div className="p-3 bg-muted rounded font-mono text-lg">Binary: {result}</div>
            <div className="p-3 bg-muted rounded font-mono text-sm">Decimal: {parseInt(result, 2)}</div>
            <div className="p-3 bg-muted rounded font-mono text-sm">Hex: {parseInt(result, 2).toString(16).toUpperCase()}</div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BinaryCalculator;