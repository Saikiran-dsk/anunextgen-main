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

const NumberBaseConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [fromBase, setFromBase] = useState<number>(10);
  const [results, setResults] = useState<Record<string, string>>({});

  const convert = useCallback(() => {
    if (!input) return;
    try {
      const num = parseInt(input, fromBase);
      if (isNaN(num)) {
        toast({ title: "Error", description: "Invalid number for selected base", variant: "destructive" });
        return;
      }
      setResults({
        'Binary (Base 2)': num.toString(2),
        'Octal (Base 8)': num.toString(8),
        'Decimal (Base 10)': num.toString(10),
        'Hexadecimal (Base 16)': num.toString(16).toUpperCase()
      });
    } catch (e) {
      reportError(e as Error, 'NumberBaseConverter.convert');
    }
  }, [input, fromBase, toast, reportError]);

  const copyOutput = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'NumberBaseConverter.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Number Base Converter</h1><p className="text-sm text-muted-foreground">Convert numbers between different bases</p></div>
        <div className="flex gap-2"><Badge variant="outline">Number & Math</Badge><Badge variant="secondary">Base</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>From Base</Label><select value={fromBase} onChange={(e) => setFromBase(parseInt(e.target.value))} className="border rounded px-3 py-2"><option value="2">Binary (2)</option><option value="8">Octal (8)</option><option value="10">Decimal (10)</option><option value="16">Hexadecimal (16)</option></select></div>
        <div className="flex-1"><Label>Number</Label><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter number..." /></div>
        <Button onClick={convert} disabled={!input} className="gap-2"><Hash className="h-4 w-4" /> Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResults({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.entries(results).map(([label, value]) => (
            <Card key={label}>
              <CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{label}</span><Button variant="outline" size="sm" onClick={() => copyOutput(value, label)} className="gap-2"><Copy className="h-3 w-3" /> Copy</Button></CardTitle></CardHeader>
              <CardContent><div className="p-3 bg-muted rounded font-mono text-lg">{value}</div></CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default NumberBaseConverter;