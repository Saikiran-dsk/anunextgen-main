import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Hash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const TokenCounter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [text, setText] = useState<string>('');
  const [counts, setCounts] = useState<Record<string, number>>({});

  const count = useCallback(() => {
    if (!text) return;
    try {
      // Approximate token counts based on common estimations
      const words = text.trim().split(/\s+/).filter(Boolean).length;
      const chars = text.length;
      // GPT models: ~4 chars per token, ~0.75 words per token
      const gptTokens = Math.round(chars / 4);
      const gptWords = Math.round(words * 1.3);
      
      setCounts({
        'Characters': chars,
        'Words': words,
        'Sentences': text.split(/[.!?]+/).filter(Boolean).length,
        'Paragraphs': text.split(/\n\s*\n/).filter(Boolean).length,
        'Est. GPT Tokens (chars)': gptTokens,
        'Est. GPT Tokens (words)': gptWords,
        'Avg Tokens': Math.round((gptTokens + gptWords) / 2)
      });
    } catch (e) { reportError(e as Error, 'TokenCounter.count'); }
  }, [text, reportError]);

  const copyValue = useCallback(async () => {
    const output = Object.entries(counts).map(([k, v]) => `${k}: ${v}`).join('\n');
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Counts copied." }); }
    catch (error) { reportError(error as Error, 'TokenCounter.copy'); }
  }, [counts, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">AI Token Counter</h1><p className="text-sm text-muted-foreground">Estimate token count for AI models</p></div>
        <div className="flex gap-2"><Badge variant="outline">AI & ML</Badge><Badge variant="secondary">Tokens</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={count} disabled={!text} className="gap-2"><Hash className="h-4 w-4" /> Count Tokens</Button>
        <Button variant="outline" size="sm" onClick={() => { setText(''); setCounts({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Text Input</CardTitle></CardHeader><CardContent><Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter text to count tokens..." className="h-[250px]" /></CardContent></Card>
        <div className="space-y-4">
          {Object.keys(counts).length > 0 && (
            <>
              <Card><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>Token Estimates</span></CardTitle></CardHeader><CardContent className="space-y-2">
                <div className="p-3 bg-green-50 rounded border border-green-200"><div className="text-3xl font-bold text-green-700">{counts['Avg Tokens']}</div><div className="text-sm text-green-600">Estimated Tokens</div></div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(counts).filter(([k]) => k !== 'Avg Tokens').map(([key, value]) => (
                    <div key={key} className="p-2 bg-muted rounded"><div className="text-xs text-muted-foreground">{key}</div><div className="font-semibold">{value.toLocaleString()}</div></div>
                  ))}
                </div>
              </CardContent></Card>
              <Card><CardContent className="pt-6"><div className="text-xs text-muted-foreground"><p>Token counts are estimated. GPT models use ~4 characters per token or ~0.75 words per token.</p><p className="mt-1">For 1000 tokens: ~750 words or ~4000 characters</p></div></CardContent></Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TokenCounter;