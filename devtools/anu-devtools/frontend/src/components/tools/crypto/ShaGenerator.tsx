import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ShaGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [sha1, setSha1] = useState<string>('');
  const [sha256, setSha256] = useState<string>('');
  const [sha512, setSha512] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const generate = useCallback(async () => {
    if (!input) return;
    setLoading(true);
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(input);
      
      const sha1Buffer = await crypto.subtle.digest('SHA-1', data);
      setSha1(Array.from(new Uint8Array(sha1Buffer)).map(b => b.toString(16).padStart(2, '0')).join(''));
      
      const sha256Buffer = await crypto.subtle.digest('SHA-256', data);
      setSha256(Array.from(new Uint8Array(sha256Buffer)).map(b => b.toString(16).padStart(2, '0')).join(''));
      
      const sha512Buffer = await crypto.subtle.digest('SHA-512', data);
      setSha512(Array.from(new Uint8Array(sha512Buffer)).map(b => b.toString(16).padStart(2, '0')).join(''));
    } catch (e) {
      reportError(e as Error, 'ShaGenerator.generate');
      toast({ title: "Error", description: "Failed to generate SHA hashes", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [input, toast, reportError]);

  const copyOutput = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'ShaGenerator.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">SHA Hash Generator</h1><p className="text-sm text-muted-foreground">Generate SHA-1, SHA-256, SHA-512 hashes</p></div>
        <div className="flex gap-2"><Badge variant="outline">Hash & Crypto</Badge><Badge variant="secondary">SHA</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={generate} disabled={!input || loading} className="gap-2"><Hash className="h-4 w-4" /> {loading ? 'Generating...' : 'Generate SHA'}</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setSha1(''); setSha256(''); setSha512(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to hash..." className="h-[100px] font-mono text-sm" /></CardContent></Card>
      <div className="space-y-4">
        {sha1 && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>SHA-1</span><Button variant="outline" size="sm" onClick={() => copyOutput(sha1, 'SHA-1')} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{sha1}</div></CardContent></Card>}
        {sha256 && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>SHA-256</span><Button variant="outline" size="sm" onClick={() => copyOutput(sha256, 'SHA-256')} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{sha256}</div></CardContent></Card>}
        {sha512 && <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>SHA-512</span><Button variant="outline" size="sm" onClick={() => copyOutput(sha512, 'SHA-512')} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{sha512}</div></CardContent></Card>}
      </div>
    </div>
  );
};

export default ShaGenerator;