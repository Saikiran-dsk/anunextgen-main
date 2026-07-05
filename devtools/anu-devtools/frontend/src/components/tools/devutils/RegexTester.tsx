import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const RegexTester: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [pattern, setPattern] = useState<string>('');
  const [flags, setFlags] = useState<string>('g');
  const [testString, setTestString] = useState<string>('');
  const [matches, setMatches] = useState<Array<{ match: string; index: number; groups?: string[] }>>([]);
  const [error, setError] = useState<string | null>(null);

  const testRegex = useCallback(() => {
    if (!pattern || !testString) { setMatches([]); setError(null); return; }
    try {
      const regex = new RegExp(pattern, flags);
      const allMatches: Array<{ match: string; index: number; groups?: string[] }> = [];
      let match;
      
      if (flags.includes('g')) {
        while ((match = regex.exec(testString)) !== null) {
          allMatches.push({ match: match[0], index: match.index, groups: match.slice(1) });
          if (match[0].length === 0) regex.lastIndex++;
        }
      } else {
        match = regex.exec(testString);
        if (match) {
          allMatches.push({ match: match[0], index: match.index, groups: match.slice(1) });
        }
      }
      
      setMatches(allMatches);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid regex pattern');
      setMatches([]);
    }
  }, [pattern, flags, testString]);

  const copyMatches = useCallback(async () => {
    if (matches.length === 0) return;
    const text = matches.map(m => `${m.match} (at index ${m.index})`).join('\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Matches copied." }); }
    catch (error) { reportError(error as Error, 'RegexTester.copy'); }
  }, [matches, toast, reportError]);

  React.useEffect(() => {
    const id = setTimeout(() => { if (pattern && testString) testRegex(); }, 500);
    return () => clearTimeout(id);
  }, [pattern, flags, testString, testRegex]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Regex Tester</h1><p className="text-sm text-muted-foreground">Test and debug regular expressions</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">Regex</Badge></div>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => { setPattern(''); setTestString(''); setMatches([]); setError(null); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={copyMatches} disabled={matches.length === 0} className="gap-2"><Copy className="h-4 w-4" /> Copy Matches</Button>
      </div>
      <Card>
        <CardHeader><CardTitle>Regular Expression</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-mono">/</span>
            <Input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="Enter regex pattern..." className="flex-1 font-mono" />
            <span className="text-2xl font-mono">/</span>
            <Input value={flags} onChange={(e) => setFlags(e.target.value)} placeholder="flags" className="w-20 font-mono" />
          </div>
          <div className="flex gap-4 flex-wrap">
            {['g', 'i', 'm', 's', 'u'].map(f => (
              <div key={f} className="flex items-center space-x-2">
                <input type="checkbox" id={`flag-${f}`} checked={flags.includes(f)} onChange={(e) => setFlags(e.target.checked ? flags + f : flags.replace(f, ''))} />
                <Label htmlFor={`flag-${f}`}>{f}</Label>
              </div>
            ))}
          </div>
          {error && <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded"><AlertCircle className="h-4 w-4" /><span className="text-sm">{error}</span></div>}
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Test String</CardTitle></CardHeader><CardContent><Textarea placeholder="Enter text to test against..." value={testString} onChange={(e) => setTestString(e.target.value)} className="min-h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Matches {matches.length > 0 && <Badge variant="outline" className="ml-2">{matches.length} found</Badge>}</CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border">
          {matches.length > 0 ? matches.map((m, i) => (
            <div key={i} className="p-2 border-b last:border-0">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm bg-green-100 px-2 py-1 rounded">{m.match}</span>
                <span className="text-xs text-muted-foreground">Index: {m.index}</span>
              </div>
              {m.groups && m.groups.length > 0 && <div className="text-xs mt-1 text-muted-foreground">Groups: {m.groups.join(', ')}</div>}
            </div>
          )) : <div className="h-[200px] flex items-center justify-center text-muted-foreground">No matches found</div>}
        </ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default RegexTester;