import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const toRoman = (num: number): string => {
  const roman: [number, string][] = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let result = '';
  for (const [value, symbol] of roman) {
    while (num >= value) { result += symbol; num -= value; }
  }
  return result;
};

const fromRoman = (roman: string): number => {
  const values: Record<string, number> = { M: 1000, D: 500, C: 100, L: 50, X: 10, V: 5, I: 1 };
  let result = 0;
  for (let i = 0; i < roman.length; i++) {
    const current = values[roman[i]] || 0;
    const next = values[roman[i + 1]] || 0;
    if (current < next) result -= current;
    else result += current;
  }
  return result;
};

const RomanNumeralConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [direction, setDirection] = useState<'toRoman' | 'fromRoman'>('toRoman');

  const convert = useCallback(() => {
    if (!input) return;
    try {
      if (direction === 'toRoman') {
        const num = parseInt(input);
        if (isNaN(num) || num < 1 || num > 3999) {
          toast({ title: "Error", description: "Enter a number between 1 and 3999", variant: "destructive" });
          return;
        }
        setResult(toRoman(num));
      } else {
        const upper = input.toUpperCase().replace(/[^MDCLXVI]/g, '');
        if (!upper) {
          toast({ title: "Error", description: "Invalid Roman numeral", variant: "destructive" });
          return;
        }
        setResult(fromRoman(upper).toString());
      }
    } catch (e) {
      reportError(e as Error, 'RomanNumeralConverter.convert');
    }
  }, [input, direction, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Result copied." }); }
    catch (error) { reportError(error as Error, 'RomanNumeralConverter.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Roman Numeral Converter</h1><p className="text-sm text-muted-foreground">Convert between Roman numerals and decimal numbers</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Roman</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex-1"><Label>{direction === 'toRoman' ? 'Decimal Number (1-3999)' : 'Roman Numeral'}</Label><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={direction === 'toRoman' ? '42' : 'XLII'} /></div>
        <Button onClick={() => setDirection(direction === 'toRoman' ? 'fromRoman' : 'toRoman')} className="gap-2"><ArrowLeftRight className="h-4 w-4" /> Swap</Button>
        <Button onClick={convert} disabled={!input} className="gap-2">Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Result</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-2xl text-center">{result}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default RomanNumeralConverter;