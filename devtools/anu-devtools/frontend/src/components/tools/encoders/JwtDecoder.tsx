import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, AlertTriangle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JwtDecoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [token, setToken] = useState<string>('');
  const [header, setHeader] = useState<string>('');
  const [payload, setPayload] = useState<string>('');
  const [signature, setSignature] = useState<string>('');
  const [expired, setExpired] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');

  const decodeJwt = useCallback(() => {
    if (!token) return;
    setError('');
    try {
      const parts = token.trim().split('.');
      if (parts.length !== 3) {
        setError('Invalid JWT format. Expected 3 parts separated by dots.');
        return;
      }
      const decodedHeader = atob(parts[0]);
      const decodedPayload = atob(parts[1]);
      setHeader(JSON.stringify(JSON.parse(decodedHeader), null, 2));
      setPayload(JSON.stringify(JSON.parse(decodedPayload), null, 2));
      setSignature(parts[2]);
      
      const payloadObj = JSON.parse(decodedPayload);
      if (payloadObj.exp) {
        setExpired(Date.now() >= payloadObj.exp * 1000);
      } else {
        setExpired(null);
      }
    } catch (e) {
      setError('Failed to decode JWT: ' + (e as Error).message);
      reportError(e as Error, 'JwtDecoder.decode');
    }
  }, [token, reportError]);

  const copyOutput = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Output copied." }); }
    catch (error) { reportError(error as Error, 'JwtDecoder.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JWT Decoder</h1><p className="text-sm text-muted-foreground">Decode and inspect JSON Web Tokens</p></div>
        <div className="flex gap-2"><Badge variant="outline">Encoders</Badge><Badge variant="secondary">JWT</Badge></div>
      </div>
      <Card>
        <CardHeader><CardTitle>JWT Token</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Textarea value={token} onChange={(e) => setToken(e.target.value)} placeholder="Paste your JWT token here (eyJhbGci...)" className="h-[100px] font-mono text-sm" />
          <div className="flex gap-2"><Button onClick={decodeJwt} disabled={!token}>Decode JWT</Button>
            <Button variant="outline" onClick={() => { setToken(''); setHeader(''); setPayload(''); setSignature(''); setExpired(null); setError(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button></div>
        </CardContent>
      </Card>
      {error && <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700"><AlertTriangle className="h-5 w-5" />{error}</div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Header</span><Button variant="outline" size="sm" onClick={() => copyOutput(header)} disabled={!header} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><pre className="p-4 font-mono text-sm">{header || 'No header decoded'}</pre></ScrollArea></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Payload</span><Button variant="outline" size="sm" onClick={() => copyOutput(payload)} disabled={!payload} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><pre className="p-4 font-mono text-sm">{payload || 'No payload decoded'}</pre></ScrollArea>
            {expired !== null && <div className={`mt-2 p-2 rounded flex items-center gap-2 ${expired ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{expired ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle className="h-4 w-4" />}{expired ? 'Token Expired' : 'Token Valid'}</div>}
          </CardContent>
        </Card>
      </div>
      {signature && <Card><CardHeader><CardTitle>Signature</CardTitle></CardHeader><CardContent><div className="p-4 bg-muted rounded font-mono text-sm break-all">{signature}</div></CardContent></Card>}
    </div>
  );
};

export default JwtDecoder;