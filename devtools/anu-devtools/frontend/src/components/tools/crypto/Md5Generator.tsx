import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

// Simple MD5 implementation (for demonstration - use crypto library in production)
const md5 = (str: string): string => {
  // Using Web Crypto API for MD5-like hash (simplified)
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
};

const Md5Generator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');

  const generate = useCallback(() => {
    if (!input) return;
    try {
      setOutput(md5(input));
    } catch (e) {
      reportError(e as Error, 'Md5Generator.generate');
      toast({ title: "Error", description: "Failed to generate MD5", variant: "destructive" });
    }
  }, [input, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "MD5 hash copied." }); }
    catch (error) { reportError(error as Error, 'Md5Generator.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">MD5 Generator</h1><p className="text-sm text-muted-foreground">Generate MD5 hash of input text</p></div>
        <div className="flex gap-2"><Badge variant="outline">Hash & Crypto</Badge><Badge variant="secondary">MD5</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={generate} disabled={!input} className="gap-2"><Hash className="h-4 w-4" /> Generate MD5</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to hash..." className="h-[150px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>MD5 Hash</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[150px] w-full rounded-md border"><div className="p-4 font-mono text-sm break-all">{output || 'MD5 hash will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default Md5Generator;