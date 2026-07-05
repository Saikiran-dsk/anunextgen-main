import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Key } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const TokenGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [length, setLength] = useState<number>(32);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(false);
  const [token, setToken] = useState<string>('');

  const generate = useCallback(() => {
    try {
      const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789' + (includeSymbols ? '!@#$%^&*()_+-=' : '');
      const array = new Uint32Array(length);
      crypto.getRandomValues(array);
      let result = '';
      for (let i = 0; i < length; i++) {
        result += chars[array[i] % chars.length];
      }
      setToken(result);
    } catch (e) { reportError(e as Error, 'TokenGenerator.generate'); }
  }, [length, includeSymbols, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(token); toast({ title: "Copied!", description: "Token copied." }); }
    catch (error) { reportError(error as Error, 'TokenGenerator.copy'); }
  }, [token, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Secure Token Generator</h1><p className="text-sm text-muted-foreground">Generate cryptographically secure random tokens</p></div>
        <div className="flex gap-2"><Badge variant="outline">Security & Privacy</Badge><Badge variant="secondary">Token</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Length</Label><Input type="number" min="8" max="256" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-24" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} /> Include symbols</label>
        <Button onClick={generate} className="gap-2"><Key className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => setToken('')} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {token && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Generated Token ({length} chars)</span><Button variant="outline" size="sm" onClick={copyValue} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-sm break-all">{token}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default TokenGenerator;