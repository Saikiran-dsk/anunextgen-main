import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const HtmlEntityEncoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const encodeHtml = (text: string) => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  const decodeHtml = (text: string) => {
    const div = document.createElement('div');
    div.innerHTML = text;
    return div.textContent || div.innerText || '';
  };

  const process = useCallback(() => {
    if (!input) { setOutput(''); return; }
    try {
      setOutput(mode === 'encode' ? encodeHtml(input) : decodeHtml(input));
    } catch (e) {
      setOutput(`Error: ${e instanceof Error ? e.message : 'Invalid input'}`);
    }
  }, [input, mode]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Result copied." }); }
    catch (error) { reportError(error as Error, 'HtmlEntityEncoder.copy'); }
  }, [output, toast, reportError]);

  const swapMode = useCallback(() => { setMode(m => m === 'encode' ? 'decode' : 'encode'); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) process(); }, 500);
    return () => clearTimeout(id);
  }, [input, process]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">HTML Entity Encoder/Decoder</h1><p className="text-sm text-muted-foreground">Encode and decode HTML entities</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">HTML</Badge></div>
      </div>
      <div className="flex gap-2">
        <Button variant={mode === 'encode' ? 'default' : 'outline'} onClick={() => setMode('encode')}>Encode</Button>
        <Button variant="outline" size="sm" onClick={swapMode} className="gap-2"><ArrowLeftRight className="h-4 w-4" /> Swap</Button>
        <Button variant={mode === 'decode' ? 'default' : 'outline'} onClick={() => setMode('decode')}>Decode</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea placeholder="Enter HTML or text..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[250px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Output</CardTitle></CardHeader><CardContent><ScrollArea className="h-[250px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Result will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default HtmlEntityEncoder;