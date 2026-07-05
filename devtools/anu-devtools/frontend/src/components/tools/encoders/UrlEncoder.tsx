import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ArrowRightLeft, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UrlEncoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [spaceAsPlus, setSpaceAsPlus] = useState<boolean>(false);

  const process = useCallback(() => {
    if (!input) return;
    try {
      let result = '';
      if (mode === 'encode') {
        result = spaceAsPlus ? encodeURIComponent(input).replace(/%20/g, '+') : encodeURIComponent(input);
      } else {
        result = decodeURIComponent(input.replace(/\+/g, '%20'));
      }
      setOutput(result);
    } catch (e) {
      reportError(e as Error, 'UrlEncoder.process');
      toast({ title: "Error", description: "Invalid input for " + mode, variant: "destructive" });
    }
  }, [input, mode, spaceAsPlus, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Output copied." }); }
    catch (error) { reportError(error as Error, 'UrlEncoder.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">URL Encoder/Decoder</h1><p className="text-sm text-muted-foreground">Encode and decode URL strings with percent encoding</p></div>
        <div className="flex gap-2"><Badge variant="outline">Encoders</Badge><Badge variant="secondary">URL</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex gap-2"><Button variant={mode === 'encode' ? 'default' : 'outline'} onClick={() => setMode('encode')}>Encode</Button>
          <Button variant={mode === 'decode' ? 'default' : 'outline'} onClick={() => setMode('decode')}>Decode</Button></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={spaceAsPlus} onChange={(e) => setSpaceAsPlus(e.target.checked)} /> Encode spaces as +</label>
        <Button onClick={process} className="gap-2"><ArrowRightLeft className="h-4 w-4" /> {mode === 'encode' ? 'Encode' : 'Decode'}</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Input</CardTitle></CardHeader>
          <CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to encode or encoded text to decode..." className="h-[200px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Output will appear here...'}</div></ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UrlEncoder;