import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Minimize2, Maximize2, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonFormatter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [indentSize, setIndentSize] = useState<number>(2);
  const [sortKeys, setSortKeys] = useState<boolean>(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string>('');

  const formatJson = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const sorted = sortKeys ? sortObjectKeys(parsed) : parsed;
      setOutput(JSON.stringify(sorted, null, indentSize));
      setIsValid(true);
      setError('');
    } catch (e: any) {
      setIsValid(false);
      setError(`JSON Error: ${e.message}`);
      reportError(e as Error, 'JsonFormatter.format');
    }
  }, [input, indentSize, sortKeys, reportError]);

  const minifyJson = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setIsValid(true);
      setError('');
    } catch (e: any) {
      setIsValid(false);
      setError(`JSON Error: ${e.message}`);
      reportError(e as Error, 'JsonFormatter.minify');
    }
  }, [input, reportError]);

  const sortObjectKeys = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) return obj.map(sortObjectKeys);
    const sorted: Record<string, any> = {};
    Object.keys(obj).sort().forEach(key => { sorted[key] = sortObjectKeys(obj[key]); });
    return sorted;
  };

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "JSON copied to clipboard." }); }
    catch (e) { reportError(e as Error, 'JsonFormatter.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Formatter</h1><p className="text-sm text-muted-foreground">Format and beautify JSON with customizable indentation</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Formatter</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><label className="text-sm font-medium mb-1 block">Indent</label><select value={indentSize} onChange={(e) => setIndentSize(Number(e.target.value))} className="border rounded px-3 py-2"><option value="2">2 Spaces</option><option value="4">4 Spaces</option><option value="8">8 Spaces</option></select></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} /> Sort Keys</label>
        <Button onClick={formatJson} disabled={!input} className="gap-2"><Maximize2 className="h-4 w-4" /> Format</Button>
        <Button onClick={minifyJson} disabled={!input} variant="outline" className="gap-2"><Minimize2 className="h-4 w-4" /> Minify</Button>
        <Button onClick={copyOutput} disabled={!output} variant="outline" className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
        <Button onClick={() => { setInput(''); setOutput(''); setIsValid(null); setError(''); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder='Paste your JSON here...' className="h-[400px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center gap-2">Output{isValid !== null && (isValid ? <CheckCircle className="h-5 w-5 text-green-500" /> : <XCircle className="h-5 w-5 text-red-500" />)}</CardTitle></CardHeader><CardContent>
          {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">{error}</div>}
          <Textarea value={output} readOnly className="h-[400px] font-mono text-sm bg-muted" />
        </CardContent></Card>
      </div>
    </div>
  );
};

export default JsonFormatter;