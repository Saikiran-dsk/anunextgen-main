import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Type } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const StringUtilities: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [stats, setStats] = useState<Record<string, number | string>>({});

  const analyze = useCallback(() => {
    if (!input) return;
    try {
      const chars = input.length;
      const words = input.trim() ? input.trim().split(/\s+/).length : 0;
      const lines = input.split('\n').length;
      const sentences = input.split(/[.!?]+/).filter(Boolean).length;
      const paragraphs = input.split(/\n\s*\n/).filter(Boolean).length;
      const bytes = new Blob([input]).size;
      const charFreq: Record<string, number> = {};
      for (const char of input.toLowerCase()) {
        if (/[a-z]/.test(char)) charFreq[char] = (charFreq[char] || 0) + 1;
      }
      const sorted = Object.entries(charFreq).sort((a, b) => b[1] - a[1]).slice(0, 5);
      
      setStats({
        'Characters': chars,
        'Words': words,
        'Lines': lines,
        'Sentences': sentences,
        'Paragraphs': paragraphs || (lines > 0 ? 1 : 0),
        'Bytes': bytes,
        'Avg Word Length': words ? (input.replace(/\s/g, '').length / words).toFixed(1) : '0',
        'Top Characters': sorted.map(([c, n]) => `${c}: ${n}`).join(', ') || 'N/A'
      });
    } catch (e) {
      reportError(e as Error, 'StringUtilities.analyze');
    }
  }, [input, reportError]);

  const copyOutput = useCallback(async () => {
    const text = Object.entries(stats).map(([k, v]) => `${k}: ${v}`).join('\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Stats copied." }); }
    catch (error) { reportError(error as Error, 'StringUtilities.copy'); }
  }, [stats, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">String Utilities</h1><p className="text-sm text-muted-foreground">Analyze text with detailed statistics</p></div>
        <div className="flex gap-2"><Badge variant="outline">Text & String</Badge><Badge variant="secondary">Analysis</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={analyze} disabled={!input} className="gap-2"><Type className="h-4 w-4" /> Analyze</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setStats({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input Text</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to analyze..." className="h-[250px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Statistics</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={Object.keys(stats).length === 0} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[250px] w-full rounded-md border">
          {Object.keys(stats).length > 0 ? (
            <div className="p-4 space-y-2">
              {Object.entries(stats).map(([key, value]) => (
                <div key={key} className="flex justify-between p-2 bg-muted rounded">
                  <span className="font-semibold">{key}</span>
                  <span className="font-mono">{value}</span>
                </div>
              ))}
            </div>
          ) : <div className="h-[250px] flex items-center justify-center text-muted-foreground">Enter text and click Analyze</div>}
        </ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default StringUtilities;