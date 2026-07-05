import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, AlertCircle, CheckCircle, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownDiff: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input1, setInput1] = useState<string>('');
  const [input2, setInput2] = useState<string>('');
  const [diffResult, setDiffResult] = useState<Array<{ type: 'added' | 'removed' | 'changed'; line: number; oldValue?: string; newValue?: string }>>([]);
  const [hasCompared, setHasCompared] = useState<boolean>(false);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-diff-recent', []);

  const compare = useCallback(() => {
    if (!input1.trim() || !input2.trim()) { setDiffResult([]); setHasCompared(false); return; }
    try {
      const lines1 = input1.split('\n');
      const lines2 = input2.split('\n');
      const diffs: Array<{ type: 'added' | 'removed' | 'changed'; line: number; oldValue?: string; newValue?: string }> = [];

      const maxLines = Math.max(lines1.length, lines2.length);
      for (let i = 0; i < maxLines; i++) {
        const line1 = i < lines1.length ? lines1[i] : undefined;
        const line2 = i < lines2.length ? lines2[i] : undefined;

        if (line1 === undefined) {
          diffs.push({ type: 'added', line: i + 1, newValue: line2 });
        } else if (line2 === undefined) {
          diffs.push({ type: 'removed', line: i + 1, oldValue: line1 });
        } else if (line1 !== line2) {
          diffs.push({ type: 'changed', line: i + 1, oldValue: line1, newValue: line2 });
        }
      }

      setDiffResult(diffs);
      setHasCompared(true);

      const combined = `${input1}\n---\n${input2}`;
      if (!recentInputs.includes(combined)) {
        const newRecent = [combined, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'MarkdownDiff.compare'); }
  }, [input1, input2, recentInputs, setRecentInputs, reportError]);

  const swapInputs = useCallback(() => { setInput1(input2); setInput2(input1); }, [input1, input2]);
  const clearAll = useCallback(() => { setInput1(''); setInput2(''); setDiffResult([]); setHasCompared(false); }, []);

  const copyResult = useCallback(async () => {
    if (diffResult.length === 0) return;
    const text = diffResult.map(d => {
      if (d.type === 'added') return `+ Line ${d.line}: ${d.newValue}`;
      if (d.type === 'removed') return `- Line ${d.line}: ${d.oldValue}`;
      return `~ Line ${d.line}: ${d.oldValue} → ${d.newValue}`;
    }).join('\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Diff results copied." }); }
    catch (error) { reportError(error as Error, 'MarkdownDiff.copy'); }
  }, [diffResult, toast, reportError]);

  const downloadResult = useCallback(() => {
    if (diffResult.length === 0) return;
    const text = JSON.stringify(diffResult, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `md-diff-${Date.now()}.json`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "Diff results downloaded." });
  }, [diffResult, toast]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown Diff</h1><p className="text-sm text-muted-foreground">Compare two Markdown documents</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Diff</Badge></div>
      </div>

      {hasCompared && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${diffResult.length > 0 ? 'bg-yellow-50 border border-yellow-200' : 'bg-green-50 border border-green-200'}`}>
          {diffResult.length > 0 ? <AlertCircle className="h-4 w-4 text-yellow-600" /> : <CheckCircle className="h-4 w-4 text-green-600" />}
          <span className={`text-sm ${diffResult.length > 0 ? 'text-yellow-700' : 'text-green-700'}`}>
            {diffResult.length > 0 ? `Found ${diffResult.length} difference(s)` : 'Documents are identical'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Markdown Document 1</CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste first Markdown..." value={input1} onChange={(e) => setInput1(e.target.value)} className="min-h-[250px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Markdown Document 2</CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste second Markdown..." value={input2} onChange={(e) => setInput2(e.target.value)} className="min-h-[250px] font-mono text-sm" /></CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-center gap-4">
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear All</Button>
        <Button variant="outline" size="sm" onClick={swapInputs} className="gap-2"><ArrowLeftRight className="h-4 w-4" /> Swap</Button>
        <Button onClick={compare} className="gap-2">Compare Documents</Button>
      </div>

      {hasCompared && diffResult.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Diff Results</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyResult} className="gap-2">Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadResult} className="gap-2">Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] w-full rounded-md border">
              <div className="p-4 font-mono text-sm">
                {diffResult.slice(0, 100).map((diff, index) => (
                  <div key={index} className={`py-1 ${diff.type === 'added' ? 'text-green-600' : diff.type === 'removed' ? 'text-red-600' : 'text-yellow-600'}`}>
                    {diff.type === 'added' ? '+' : diff.type === 'removed' ? '-' : '~'} Line {diff.line}: 
                    {diff.oldValue !== undefined && ` "${diff.oldValue}"`}
                    {diff.type === 'changed' && ' → '}
                    {diff.newValue !== undefined && ` "${diff.newValue}"`}
                  </div>
                ))}
                {diffResult.length > 100 && <div className="text-gray-400 italic mt-2">... and {diffResult.length - 100} more differences</div>}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {hasCompared && diffResult.length === 0 && (
        <Card>
          <CardContent className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
            <p>The two Markdown documents are identical - no differences found.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MarkdownDiff;