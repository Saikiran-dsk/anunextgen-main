import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Dice5 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const RandomNumberGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [min, setMin] = useState<string>('1');
  const [max, setMax] = useState<string>('100');
  const [count, setCount] = useState<string>('5');
  const [numbers, setNumbers] = useState<number[]>([]);

  const generate = useCallback(() => {
    const minVal = parseInt(min);
    const maxVal = parseInt(max);
    const countVal = parseInt(count);
    if (isNaN(minVal) || isNaN(maxVal) || isNaN(countVal)) {
      toast({ title: "Error", description: "Invalid input", variant: "destructive" });
      return;
    }
    if (countVal > 1000) {
      toast({ title: "Error", description: "Max count is 1000", variant: "destructive" });
      return;
    }
    const result: number[] = [];
    for (let i = 0; i < countVal; i++) {
      result.push(Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal);
    }
    setNumbers(result);
  }, [min, max, count, toast]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(numbers.join(', ')); toast({ title: "Copied!", description: "Numbers copied." }); }
    catch (error) { reportError(error as Error, 'RandomNumberGenerator.copy'); }
  }, [numbers, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Random Number Generator</h1><p className="text-sm text-muted-foreground">Generate random numbers in a specified range</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Random</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Min</Label><Input type="number" value={min} onChange={(e) => setMin(e.target.value)} className="w-24" /></div>
        <div><Label>Max</Label><Input type="number" value={max} onChange={(e) => setMax(e.target.value)} className="w-24" /></div>
        <div><Label>Count</Label><Input type="number" min="1" max="1000" value={count} onChange={(e) => setCount(e.target.value)} className="w-24" /></div>
        <Button onClick={generate} className="gap-2"><Dice5 className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => setNumbers([])} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {numbers.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Random Numbers ({numbers.length})</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[150px] w-full rounded-md border"><div className="p-4 font-mono text-sm">{numbers.join(', ')}</div></ScrollArea></CardContent>
        </Card>
      )}
    </div>
  );
};

export default RandomNumberGenerator;