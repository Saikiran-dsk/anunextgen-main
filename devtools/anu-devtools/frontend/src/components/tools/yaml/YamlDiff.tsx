import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, RefreshCw, AlertCircle, CheckCircle, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const parseYaml = (text: string): any => {
  const lines = text.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  const result: any = {};
  let currentKey = '';
  let currentArray: any[] = [];
  let inArray = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      if (!inArray) { inArray = true; currentArray = []; }
      const value = trimmed.substring(2).trim();
      if (value === 'true') currentArray.push(true);
      else if (value === 'false') currentArray.push(false);
      else if (!isNaN(Number(value))) currentArray.push(Number(value));
      else currentArray.push(value.replace(/['"]/g, ''));
      continue;
    }
    if (inArray && currentKey) { result[currentKey] = [...currentArray]; inArray = false; currentArray = []; }
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();
      if (value === '' || value === '|' || value === '>') { currentKey = key; inArray = false; }
      else {
        if (value === 'true') result[key] = true;
        else if (value === 'false') result[key] = false;
        else if (value === 'null' || value === '~') result[key] = null;
        else if (!isNaN(Number(value))) result[key] = Number(value);
        else result[key] = value.replace(/['"]/g, '');
      }
    }
  }
  if (inArray && currentKey && currentArray.length > 0) result[currentKey] = currentArray;
  return result;
};

const diffObjects = (obj1: any, obj2: any, path: string = ''): Array<{ path: string; type: 'added' | 'removed' | 'changed'; oldValue?: any; newValue?: any }> => {
  const diffs: Array<{ path: string; type: 'added' | 'removed' | 'changed'; oldValue?: any; newValue?: any }> = [];
  
  if (obj1 === obj2) return diffs;
  
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object' || obj1 === null || obj2 === null) {
    diffs.push({ path, type: 'changed', oldValue: obj1, newValue: obj2 });
    return diffs;
  }
  
  const allKeys = new Set([...Object.keys(obj1), ...Object.keys(obj2)]);
  
  for (const key of allKeys) {
    const currentPath = path ? `${path}.${key}` : key;
    
    if (!(key in obj1)) {
      diffs.push({ path: currentPath, type: 'added', newValue: obj2[key] });
    } else if (!(key in obj2)) {
      diffs.push({ path: currentPath, type: 'removed', oldValue: obj1[key] });
    } else if (JSON.stringify(obj1[key]) !== JSON.stringify(obj2[key])) {
      if (typeof obj1[key] === 'object' && typeof obj2[key] === 'object') {
        diffs.push(...diffObjects(obj1[key], obj2[key], currentPath));
      } else {
        diffs.push({ path: currentPath, type: 'changed', oldValue: obj1[key], newValue: obj2[key] });
      }
    }
  }
  
  return diffs;
};

const YamlDiff: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input1, setInput1] = useState<string>('');
  const [input2, setInput2] = useState<string>('');
  const [diffResult, setDiffResult] = useState<Array<{ path: string; type: 'added' | 'removed' | 'changed'; oldValue?: any; newValue?: any }>>([]);
  const [hasCompared, setHasCompared] = useState<boolean>(false);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('yaml-diff-recent', []);

  const compare = useCallback(() => {
    if (!input1.trim() || !input2.trim()) { setDiffResult([]); setHasCompared(false); return; }
    try {
      const parsed1 = parseYaml(input1);
      const parsed2 = parseYaml(input2);
      const diffs = diffObjects(parsed1, parsed2);
      setDiffResult(diffs);
      setHasCompared(true);
      
      const combined = `${input1}\n---\n${input2}`;
      if (!recentInputs.includes(combined)) {
        const newRecent = [combined, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) {
      reportError(e as Error, 'YamlDiff.compare');
    }
  }, [input1, input2, recentInputs, setRecentInputs, reportError]);

  const swapInputs = useCallback(() => {
    setInput1(input2);
    setInput2(input1);
  }, [input1, input2]);

  const copyResult = useCallback(async () => {
    if (diffResult.length === 0) return;
    const text = diffResult.map(d => {
      if (d.type === 'added') return `+ ${d.path}: ${JSON.stringify(d.newValue)}`;
      if (d.type === 'removed') return `- ${d.path}: ${JSON.stringify(d.oldValue)}`;
      return `~ ${d.path}: ${JSON.stringify(d.oldValue)} → ${JSON.stringify(d.newValue)}`;
    }).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied!", description: "Diff results copied." });
    } catch (error) { reportError(error as Error, 'YamlDiff.copy'); }
  }, [diffResult, toast, reportError]);

  const downloadResult = useCallback(() => {
    if (diffResult.length === 0) return;
    const text = JSON.stringify(diffResult, null, 2);
    const blob = new Blob([text], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `yaml-diff-${Date.now()}.json`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "Diff results downloaded." });
  }, [diffResult, toast]);

  const clearAll = useCallback(() => {
    setInput1(''); setInput2(''); setDiffResult([]); setHasCompared(false);
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">YAML Diff</h1><p className="text-sm text-muted-foreground">Compare two YAML documents with visual diff</p></div>
        <div className="flex gap-2"><Badge variant="outline">YAML Tools</Badge><Badge variant="secondary">Diff</Badge></div>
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
          <CardHeader><CardTitle>YAML Document 1</CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste first YAML document..." value={input1} onChange={(e) => setInput1(e.target.value)} className="min-h-[250px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>YAML Document 2</CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste second YAML document..." value={input2} onChange={(e) => setInput2(e.target.value)} className="min-h-[250px] font-mono text-sm" /></CardContent>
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
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyResult} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadResult} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] w-full rounded-md border">
              <div className="p-4 font-mono text-sm">
                {diffResult.map((diff, index) => (
                  <div key={index} className={`py-1 ${
                    diff.type === 'added' ? 'text-green-600' : 
                    diff.type === 'removed' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {diff.type === 'added' ? '+' : diff.type === 'removed' ? '-' : '~'} {diff.path}: 
                    {diff.oldValue !== undefined && ` ${JSON.stringify(diff.oldValue)}`}
                    {diff.type === 'changed' && ' → '}
                    {diff.newValue !== undefined && ` ${JSON.stringify(diff.newValue)}`}
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {hasCompared && diffResult.length === 0 && (
        <Card>
          <CardContent className="text-center py-8 text-muted-foreground">
            <CheckCircle className="h-12 w-12 mx-auto mb-2 text-green-500" />
            <p>The two YAML documents are identical - no differences found.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default YamlDiff;