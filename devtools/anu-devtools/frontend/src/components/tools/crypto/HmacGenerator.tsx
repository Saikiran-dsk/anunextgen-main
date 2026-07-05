import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Key } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const HmacGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const [algorithm, setAlgorithm] = useState<string>('SHA-256');
  const [output, setOutput] = useState<string>('');

  const generate = useCallback(async () => {
    if (!input || !secret) return;
    try {
      const encoder = new TextEncoder();
      const keyData = encoder.encode(secret);
      const msgData = encoder.encode(input);
      
      const key = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: { name: algorithm } }, false, ['sign']);
      const signature = await crypto.subtle.sign('HMAC', key, msgData);
      setOutput(Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, '0')).join(''));
    } catch (e) {
      reportError(e as Error, 'HmacGenerator.generate');
      toast({ title: "Error", description: "Failed to generate HMAC", variant: "destructive" });
    }
  }, [input, secret, algorithm, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "HMAC copied." }); }
    catch (error) { reportError(error as Error, 'HmacGenerator.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">HMAC Generator</h1><p className="text-sm text-muted-foreground">Generate HMAC with specified algorithm and key</p></div>
        <div className="flex gap-2"><Badge variant="outline">Hash & Crypto</Badge><Badge variant="secondary">HMAC</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={generate} disabled={!input || !secret} className="gap-2"><Key className="h-4 w-4" /> Generate HMAC</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setSecret(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div><Label>Algorithm</Label><select value={algorithm} onChange={(e) => setAlgorithm(e.target.value)} className="w-full border rounded px-3 py-2"><option value="SHA-1">SHA-1</option><option value="SHA-256">SHA-256</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select></div>
        <div className="md:col-span-2"><Label>Secret Key</Label><Input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} placeholder="Enter secret key..." /></div>
      </div>
      <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter message to sign..." className="h-[100px] font-mono text-sm" /></CardContent></Card>
      {output && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>HMAC ({algorithm})</span><Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{output}</div></CardContent></Card>}
    </div>
  );
};

export default HmacGenerator;