import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const StringReverse: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [mode, setMode] = useState<'char' | 'word'>('char');

  const reverse = useCallback(() => {
    if (!input) return;
    try {
      if (mode === 'char') {
        setOutput(input.split('').reverse().join(''));
      } else {
        setOutput(input.split(' ').reverse().join(' '));
      }
    } catch (e) {
      reportError(e as Error, 'StringReverse.reverse');
    }
  }, [input, mode, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Reversed text copied." }); }
    catch (error) { reportError(error as Error, 'StringReverse.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">String Reverse</h1><p className="text-sm text-muted-foreground">Reverse the order of characters or words</p></div>
        <div className="flex gap-2"><Badge variant="outline">Text & String</Badge><Badge variant="secondary">Reverse</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex gap-2"><Button variant={mode === 'char' ? 'default' : 'outline'} onClick={() => setMode('char')}>Reverse Chars</Button>
          <Button variant={mode === 'word' ? 'default' : 'outline'} onClick={() => setMode('word')}>Reverse Words</Button></div>
        <Button onClick={reverse} disabled={!input} className="gap-2"><ArrowLeftRight className="h-4 w-4" /> Reverse</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to reverse..." className="h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Output</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Reversed text will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default StringReverse;