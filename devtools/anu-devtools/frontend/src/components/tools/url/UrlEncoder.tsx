import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Link } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UrlEncoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [encoded, setEncoded] = useState<string>('');
  const [decoded, setDecoded] = useState<string>('');

  const encode = useCallback(() => {
    if (!input) return;
    try {
      setEncoded(encodeURIComponent(input));
    } catch (e) { reportError(e as Error, 'UrlEncoder.encode'); }
  }, [input, reportError]);

  const decode = useCallback(() => {
    if (!input) return;
    try {
      setDecoded(decodeURIComponent(input));
    } catch (e) {
      toast({ title: "Error", description: "Invalid encoded string", variant: "destructive" });
      reportError(e as Error, 'UrlEncoder.decode');
    }
  }, [input, toast, reportError]);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'UrlEncoder.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">URL Encoder/Decoder</h1><p className="text-sm text-muted-foreground">Encode and decode URL components</p></div>
        <div className="flex gap-2"><Badge variant="outline">URL & Web</Badge><Badge variant="secondary">Encode</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={encode} disabled={!input} className="gap-2"><Link className="h-4 w-4" /> Encode</Button>
        <Button onClick={decode} disabled={!input} className="gap-2"><Link className="h-4 w-4" /> Decode</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setEncoded(''); setDecoded(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter URL or text to encode/decode..." className="h-[150px] font-mono text-sm" /></CardContent></Card>
        <div className="space-y-4">
          {encoded && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Encoded</span><Button variant="outline" size="sm" onClick={() => copyValue(encoded, 'Encoded')}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{encoded}</div></CardContent></Card>}
          {decoded && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Decoded</span><Button variant="outline" size="sm" onClick={() => copyValue(decoded, 'Decoded')}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{decoded}</div></CardContent></Card>}
        </div>
      </div>
    </div>
  );
};

export default UrlEncoder;