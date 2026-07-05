import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowUpDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonSorter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [sortArrays, setSortArrays] = useState<boolean>(false);

  const sortDeep = (obj: any): any => {
    if (obj === null || typeof obj !== 'object') return obj;
    if (Array.isArray(obj)) {
      if (sortArrays) {
        const sorted = obj.map(sortDeep).sort((a, b) => {
          if (typeof a === 'string' && typeof b === 'string') return sortDirection === 'asc' ? a.localeCompare(b) : b.localeCompare(a);
          return sortDirection === 'asc' ? (a as any) - (b as any) : (b as any) - (a as any);
        });
        return sorted;
      }
      return obj.map(sortDeep);
    }
    const keys = Object.keys(obj).sort((a, b) => sortDirection === 'asc' ? a.localeCompare(b) : b.localeCompare(a));
    const sorted: Record<string, any> = {};
    keys.forEach(key => { sorted[key] = sortDeep(obj[key]); });
    return sorted;
  };

  const sortJson = useCallback(() => {
    if (!input.trim()) return;
    try {
      const parsed = JSON.parse(input);
      const sorted = sortDeep(parsed);
      setOutput(JSON.stringify(sorted, null, 2));
      toast({ title: "Sorted!", description: "JSON keys have been sorted." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      reportError(e as Error, 'JsonSorter.sort');
    }
  }, [input, sortDirection, sortArrays, toast, reportError]);

  const copyOutput = useCallback(async () => { try { await navigator.clipboard.writeText(output); toast({ title: "Copied!" }); } catch (e) { reportError(e as Error, 'JsonSorter.copy'); } }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Sorter</h1><p className="text-sm text-muted-foreground">Sort JSON keys and array values</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Sorter</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><label className="text-sm font-medium mb-1 block">Direction</label><select value={sortDirection} onChange={(e) => setSortDirection(e.target.value as 'asc' | 'desc')} className="border rounded px-3 py-2"><option value="asc">Ascending (A-Z)</option><option value="desc">Descending (Z-A)</option></select></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sortArrays} onChange={(e) => setSortArrays(e.target.checked)} /> Sort Arrays</label>
        <Button onClick={sortJson} disabled={!input} className="gap-2"><ArrowUpDown className="h-4 w-4" /> Sort</Button>
        <Button onClick={copyOutput} disabled={!output} variant="outline" className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
        <Button onClick={() => { setInput(''); setOutput(''); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON..." className="h-[400px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Sorted Output</CardTitle></CardHeader><CardContent><Textarea value={output} readOnly className="h-[400px] font-mono text-sm bg-muted" /></CardContent></Card>
      </div>
    </div>
  );
};

export default JsonSorter;