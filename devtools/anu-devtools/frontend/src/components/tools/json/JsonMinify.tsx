import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Minimize2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonMinify: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');

  const minify = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      toast({ title: "Minified!", description: "JSON has been minified successfully." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      reportError(e as Error, 'JsonMinify.minify');
    }
  }, [input, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Minified JSON copied." }); }
    catch (e) { reportError(e as Error, 'JsonMinify.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Minify</h1><p className="text-sm text-muted-foreground">Remove all whitespace and comments from JSON</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Minifier</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={minify} disabled={!input} className="gap-2"><Minimize2 className="h-4 w-4" /> Minify</Button>
        <Button onClick={copyOutput} disabled={!output} variant="outline" className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
        <Button onClick={() => { setInput(''); setOutput(''); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input (Formatted JSON)</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste formatted JSON..." className="h-[400px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Output (Minified)</CardTitle></CardHeader><CardContent><Textarea value={output} readOnly className="h-[400px] font-mono text-sm bg-muted" /></CardContent></Card>
      </div>
    </div>
  );
};

export default JsonMinify;