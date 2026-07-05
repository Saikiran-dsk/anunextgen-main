import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JwtDecoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [decoded, setDecoded] = useState<{ header?: any; payload?: any; signature?: string; valid?: boolean; error?: string }>({});

  const decodeJwt = useCallback((token: string) => {
    try {
      const parts = token.trim().split('.');
      if (parts.length !== 3) {
        setDecoded({ valid: false, error: 'Invalid JWT format. Expected 3 parts separated by dots.' });
        return;
      }

      const header = JSON.parse(atob(parts[0]));
      const payload = JSON.parse(atob(parts[1]));
      const signature = parts[2];

      // Check if token is expired
      const isExpired = payload.exp ? Date.now() >= payload.exp * 1000 : false;

      setDecoded({ header, payload, signature, valid: !isExpired, error: isExpired ? 'Token is expired' : undefined });
    } catch (e) {
      setDecoded({ valid: false, error: `Failed to decode: ${e instanceof Error ? e.message : 'Invalid JWT'}` });
    }
  }, []);

  const copyOutput = useCallback(async () => {
    if (!decoded.header && !decoded.payload) return;
    const text = JSON.stringify({ header: decoded.header, payload: decoded.payload }, null, 2);
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Decoded JWT copied." }); }
    catch (error) { reportError(error as Error, 'JwtDecoder.copy'); }
  }, [decoded, toast, reportError]);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input.trim()) decodeJwt(input); else setDecoded({}); }, 500);
    return () => clearTimeout(id);
  }, [input, decodeJwt]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JWT Decoder</h1><p className="text-sm text-muted-foreground">Decode and inspect JSON Web Tokens</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">JWT</Badge></div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setDecoded({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={copyOutput} disabled={!decoded.header} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>JWT Token</CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your JWT token here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[200px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Decoded</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border">
            {decoded.valid !== undefined && (
              <div className={`p-2 flex items-center gap-2 ${decoded.valid ? 'bg-green-50' : 'bg-red-50'}`}>
                {decoded.valid ? <CheckCircle className="h-4 w-4 text-green-500" /> : <AlertCircle className="h-4 w-4 text-red-500" />}
                <span className="text-sm">{decoded.valid ? 'Valid Token' : decoded.error}</span>
              </div>
            )}
            {decoded.header ? (
              <div className="p-4">
                <div className="mb-2"><span className="font-semibold">Header:</span><pre className="text-xs bg-muted p-2 rounded mt-1">{JSON.stringify(decoded.header, null, 2)}</pre></div>
                <div className="mb-2"><span className="font-semibold">Payload:</span><pre className="text-xs bg-muted p-2 rounded mt-1">{JSON.stringify(decoded.payload, null, 2)}</pre></div>
                <div><span className="font-semibold">Signature:</span><div className="text-xs font-mono bg-muted p-2 rounded mt-1 truncate">{decoded.signature}</div></div>
              </div>
            ) : <div className="h-[200px] flex items-center justify-center text-muted-foreground">Paste a JWT to decode</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default JwtDecoder;