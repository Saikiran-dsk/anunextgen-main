import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface ValidationIssue { line: number; message: string; type: 'error' | 'warning'; }

const MarkdownValidator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [issues, setIssues] = useState<ValidationIssue[]>([]);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-validator-recent', []);

  const validate = useCallback(() => {
    if (!input.trim()) { setIssues([]); return; }
    const lines = input.split('\n');
    const validationIssues: ValidationIssue[] = [];

    lines.forEach((line, idx) => {
      // Check for headers without space after #
      if (/^#{1,6}[^#\s]/.test(line)) {
        validationIssues.push({ line: idx + 1, message: 'Header should have space after #', type: 'error' });
      }
      // Check for unclosed bold/italic
      const boldCount = (line.match(/\*\*/g) || []).length;
      const italicCount = (line.match(/(?<!\*)\*(?!\*)/g) || []).length;
      if (boldCount % 2 !== 0) {
        validationIssues.push({ line: idx + 1, message: 'Unclosed bold formatting', type: 'error' });
      }
      if (italicCount % 2 !== 0) {
        validationIssues.push({ line: idx + 1, message: 'Unclosed italic formatting', type: 'error' });
      }
      // Check for links without text
      if (/^\[\]\([^)]+\)$/.test(line.trim())) {
        validationIssues.push({ line: idx + 1, message: 'Link has no display text', type: 'warning' });
      }
      // Check for images without alt text
      if (/^!\[\]\([^)]+\)$/.test(line.trim())) {
        validationIssues.push({ line: idx + 1, message: 'Image has no alt text', type: 'warning' });
      }
      // Check for empty links
      if (/\[\]\(\)/.test(line)) {
        validationIssues.push({ line: idx + 1, message: 'Empty link detected', type: 'error' });
      }
      // Check for inconsistent list markers
      if (/^\s*[-*+]\s/.test(line)) {
        const marker = line.match(/^\s*([-*+])\s/)?.[1];
        const prevList = lines.slice(0, idx).reverse().find(l => /^\s*[-*+]\s/.test(l));
        if (prevList) {
          const prevMarker = prevList.match(/^\s*([-*+])\s/)?.[1];
          if (marker && prevMarker && marker !== prevMarker) {
            validationIssues.push({ line: idx + 1, message: 'Inconsistent list marker', type: 'warning' });
          }
        }
      }
    });

    setIssues(validationIssues);
    if (validationIssues.filter(i => i.type === 'error').length === 0) {
      toast({ title: "Validation Complete", description: "Markdown is valid!" });
    }
  }, [input, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => validate(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [validate]);

  const clearAll = useCallback(() => { setInput(''); setIssues([]); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) validate(); }, 500);
    return () => clearTimeout(id);
  }, [input, validate]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown Validator</h1><p className="text-sm text-muted-foreground">Validate Markdown syntax and structure</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Validator</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input Markdown</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <input id="upload" type="file" accept=".md,.markdown,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your Markdown here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[350px] font-mono text-sm" /><Button onClick={validate} className="w-full mt-4">Validate</Button></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Validation Results</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border">
            {issues.length > 0 ? issues.map((issue, i) => (
              <div key={i} className={`p-2 flex items-center gap-2 ${issue.type === 'error' ? 'bg-red-50' : 'bg-yellow-50'}`}>
                {issue.type === 'error' ? <AlertCircle className="h-4 w-4 text-red-500" /> : <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                <span className="text-sm">Line {issue.line}: {issue.message}</span>
              </div>
            )) : <div className="h-[350px] flex items-center justify-center text-green-600"><CheckCircle className="h-12 w-12 mr-2" /> No issues found!</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarkdownValidator;