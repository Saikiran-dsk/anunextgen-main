import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const HashGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [hashes, setHashes] = useState<Record<string, string>>({});

  const generateHashes = useCallback(async () => {
    if (!input) { setHashes({}); return; }
    try {
      const algorithms = ['SHA-1', 'SHA-256', 'SHA-512'];
      const results: Record<string, string> = {};
      
      for (const algo of algorithms) {
        const msgBuffer = new TextEncoder().encode(input);
        const hashBuffer = await crypto.subtle.digest(algo, msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        results[algo] = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      }
      
      // Simple MD5 implementation (for demo purposes)
      let md5 = '';
      try {
        const msgBuffer = new TextEncoder().encode(input);
        const hashBuffer = await crypto.subtle.digest('MD5', msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        md5 = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      } catch {
        md5 = 'MD5 not supported in this browser';
      }
      results['MD5'] = md5;
      
      setHashes(results);
    } catch (e) { reportError(e as Error, 'HashGenerator.generate'); }
  }, [input, reportError]);

  const copyHash = useCallback(async (algo: string) => {
    if (!hashes[algo]) return;
    try { await navigator.clipboard.writeText(hashes[algo]); toast({ title: "Copied!", description: `${algo} hash copied.` }); }
    catch (error) { reportError(error as Error, 'HashGenerator.copy'); }
  }, [hashes, toast, reportError]);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) generateHashes(); }, 500);
    return () => clearTimeout(id);
  }, [input, generateHashes]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Hash Generator</h1><p className="text-sm text-muted-foreground">Generate cryptographic hashes</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">Hash</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input Text</span>
            <Button variant="outline" size="sm" onClick={() => { setInput(''); setHashes({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Enter text to hash..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[200px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Generated Hashes</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border">
            {Object.keys(hashes).length > 0 ? Object.entries(hashes).map(([algo, hash]) => (
              <div key={algo} className="p-2 border-b last:border-0 flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0"><span className="font-semibold text-xs">{algo}:</span><div className="text-xs font-mono truncate">{hash}</div></div>
                <Button variant="outline" size="sm" onClick={() => copyHash(algo)}><Copy className="h-3 w-3" /></Button>
              </div>
            )) : <div className="h-[200px] flex items-center justify-center text-muted-foreground">Enter text to generate hashes</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HashGenerator;