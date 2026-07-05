import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Replace } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const StringReplace: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [find, setFind] = useState<string>('');
  const [replace, setReplace] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [useRegex, setUseRegex] = useState<boolean>(false);
  const [caseSensitive, setCaseSensitive] = useState<boolean>(true);

  const performReplace = useCallback(() => {
    if (!input || !find) return;
    try {
      let result;
      if (useRegex) {
        const flags = caseSensitive ? 'g' : 'gi';
        const regex = new RegExp(find, flags);
        result = input.replace(regex, replace);
      } else {
        if (caseSensitive) {
          result = input.split(find).join(replace);
        } else {
          const regex = new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
          result = input.replace(regex, replace);
        }
      }
      setOutput(result);
    } catch (e) {
      reportError(e as Error, 'StringReplace.replace');
      toast({ title: "Error", description: "Invalid regex pattern", variant: "destructive" });
    }
  }, [input, find, replace, useRegex, caseSensitive, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Replaced text copied." }); }
    catch (error) { reportError(error as Error, 'StringReplace.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">String Replace</h1><p className="text-sm text-muted-foreground">Find and replace text with regex support</p></div>
        <div className="flex gap-2"><Badge variant="outline">Text & String</Badge><Badge variant="secondary">Replace</Badge></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><Label>Find</Label><Input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Text to find..." /></div>
        <div><Label>Replace with</Label><Input value={replace} onChange={(e) => setReplace(e.target.value)} placeholder="Replacement text..." /></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={useRegex} onChange={(e) => setUseRegex(e.target.checked)} /> Use Regex</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} /> Case Sensitive</label>
        <Button onClick={performReplace} disabled={!input || !find} className="gap-2"><Replace className="h-4 w-4" /> Replace All</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setFind(''); setReplace(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text for find and replace..." className="h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Output</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Replaced text will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default StringReplace;