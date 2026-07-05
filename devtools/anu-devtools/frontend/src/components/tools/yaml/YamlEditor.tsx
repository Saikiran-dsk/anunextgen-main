import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw, AlertCircle, CheckCircle, Save, Undo, Redo, TreePine, Code } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const YamlEditor: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [viewMode, setViewMode] = useState<'code' | 'tree'>('code');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('yaml-editor-recent', []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setOutput(''); setIsValid(null); setError(null); return; }
    try {
      // Basic validation - just check structure
      const lines = input.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim() && !line.trim().startsWith('#') && !line.trim().startsWith('-') && !line.includes(':') && line.trim() !== '|' && line.trim() !== '>') {
          // Allow continuation lines with indentation
          if (!line.startsWith(' ') && !line.startsWith('\t')) {
            throw new Error(`Line ${i + 1}: Invalid syntax - expected key: value pair`);
          }
        }
      }
      setOutput(input);
      setIsValid(true);
      setError(null);
      // Add to history
      const newHistory = history.slice(0, historyIndex + 1);
      newHistory.push(input);
      setHistory(newHistory.slice(-50));
      setHistoryIndex(newHistory.length - 1);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Invalid YAML';
      setIsValid(false);
      setError(msg);
    }
  }, [input, history, historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setInput(history[historyIndex - 1]);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setInput(history[historyIndex + 1]);
    }
  }, [history, historyIndex]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Content copied." }); }
    catch (error) { reportError(error as Error, 'YamlEditor.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `yaml-${Date.now()}.yaml`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "YAML file downloaded." });
  }, [output, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => processInput(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [processInput]);

  const clearAll = useCallback(() => { setInput(''); setOutput(''); setIsValid(null); setError(null); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) processInput(); }, 500);
    return () => clearTimeout(id);
  }, [input, processInput]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">YAML Editor</h1><p className="text-sm text-muted-foreground">Interactive YAML editing with live preview</p></div>
        <div className="flex gap-2"><Badge variant="outline">YAML Tools</Badge><Badge variant="secondary">Editor</Badge></div>
      </div>
      <div className="flex items-center gap-2">
        {isValid !== null && <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${isValid ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {isValid ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span className="text-sm font-medium">{isValid ? 'Valid' : 'Invalid'}</span>
        </div>}
        <Button variant="outline" size="sm" onClick={undo} disabled={historyIndex <= 0} className="gap-2"><Undo className="h-4 w-4" /> Undo</Button>
        <Button variant="outline" size="sm" onClick={redo} disabled={historyIndex >= history.length - 1} className="gap-2"><Redo className="h-4 w-4" /> Redo</Button>
        <Button variant={viewMode === 'code' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('code')} className="gap-2"><Code className="h-4 w-4" /> Code</Button>
        <Button variant={viewMode === 'tree' ? 'default' : 'outline'} size="sm" onClick={() => setViewMode('tree')} className="gap-2"><TreePine className="h-4 w-4" /> Tree</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Editor</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept=".yaml,.yml,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Edit your YAML here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[400px] font-mono text-sm" />
            {error && <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700"><AlertCircle className="h-4 w-4 inline mr-1" />{error}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Preview</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[400px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// Preview will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default YamlEditor;