import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowLeftRight, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonCompare: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [left, setLeft] = useState<string>('');
  const [right, setRight] = useState<string>('');
  const [diff, setDiff] = useState<string>('');

  const compare = useCallback(() => {
    if (!left.trim() || !right.trim()) { toast({ title: "Error", description: "Enter JSON in both panels", variant: "destructive" }); return; }
    try {
      const leftObj = JSON.parse(left);
      const rightObj = JSON.parse(right);
      const leftStr = JSON.stringify(leftObj, Object.keys(leftObj).sort());
      const rightStr = JSON.stringify(rightObj, Object.keys(rightObj).sort());
      
      if (leftStr === rightStr) {
        setDiff('✅ JSON documents are IDENTICAL');
      } else {
        const differences = findDifferences(leftObj, rightObj, '');
        setDiff('❌ JSON documents are DIFFERENT\n\n' + differences.join('\n'));
      }
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
      reportError(e as Error, 'JsonCompare.compare');
    }
  }, [left, right, toast, reportError]);

  const findDifferences = (obj1: any, obj2: any, path: string): string[] => {
    const diffs: string[] = [];
    if (typeof obj1 !== typeof obj2) {
      diffs.push(`${path || 'root'}: Type changed from ${typeof obj1} to ${typeof obj2}`);
      return diffs;
    }
    if (obj1 === null && obj2 === null) return diffs;
    if (typeof obj1 !== 'object') {
      if (obj1 !== obj2) diffs.push(`${path || 'root'}: "${obj1}" → "${obj2}"`);
      return diffs;
    }
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    keys1.forEach(key => {
      const currentPath = path ? `${path}.${key}` : key;
      if (!keys2.includes(key)) diffs.push(`${currentPath}: REMOVED (${JSON.stringify(obj1[key])})`);
      else diffs.push(...findDifferences(obj1[key], obj2[key], currentPath));
    });
    keys2.forEach(key => {
      const currentPath = path ? `${path}.${key}` : key;
      if (!keys1.includes(key)) diffs.push(`${currentPath}: ADDED (${JSON.stringify(obj2[key])})`);
    });
    return diffs;
  };

  const swap = useCallback(() => { const t = left; setLeft(right); setRight(t); }, [left, right]);
  const copyDiff = useCallback(async () => { try { await navigator.clipboard.writeText(diff); toast({ title: "Copied!" }); } catch (e) { reportError(e as Error, 'JsonCompare.copy'); } }, [diff, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Compare</h1><p className="text-sm text-muted-foreground">Compare two JSON documents with visual diff</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Compare</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={compare}>Compare</Button>
        <Button onClick={swap} variant="outline" className="gap-2"><ArrowLeftRight className="h-4 w-4" /> Swap</Button>
        <Button onClick={copyDiff} disabled={!diff} variant="outline" className="gap-2"><Copy className="h-4 w-4" /> Copy Diff</Button>
        <Button onClick={() => { setLeft(''); setRight(''); setDiff(''); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>JSON 1</CardTitle></CardHeader><CardContent><Textarea value={left} onChange={(e) => setLeft(e.target.value)} placeholder="First JSON..." className="h-[300px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>JSON 2</CardTitle></CardHeader><CardContent><Textarea value={right} onChange={(e) => setRight(e.target.value)} placeholder="Second JSON..." className="h-[300px] font-mono text-sm" /></CardContent></Card>
      </div>
      {diff && <Card><CardHeader><CardTitle>Comparison Result</CardTitle></CardHeader><CardContent><pre className="p-4 bg-muted rounded font-mono text-sm whitespace-pre-wrap">{diff}</pre></CardContent></Card>}
    </div>
  );
};

export default JsonCompare;