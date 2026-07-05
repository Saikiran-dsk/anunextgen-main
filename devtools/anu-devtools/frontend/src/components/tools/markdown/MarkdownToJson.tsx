import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownToJson: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-to-json-recent', []);

  const parseMarkdown = useCallback((text: string) => {
    const lines = text.split('\n');
    const result: any = { title: '', sections: [], metadata: {} };
    let currentSection: any = null;
    let currentList: string[] = [];

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed) return;

      // Headers
      const h1Match = trimmed.match(/^#\s+(.+)$/);
      const h2Match = trimmed.match(/^##\s+(.+)$/);
      const h3Match = trimmed.match(/^###\s+(.+)$/);

      if (h1Match) {
        if (!result.title) result.title = h1Match[1];
        if (currentSection) result.sections.push(currentSection);
        currentSection = { type: 'heading1', content: h1Match[1], children: [] };
        return;
      }

      if (h2Match) {
        if (currentSection) {
          if (currentSection.children) currentSection.children.push({ type: 'heading2', content: h2Match[1] });
        } else {
          result.sections.push({ type: 'heading2', content: h2Match[1], children: [] });
        }
        return;
      }

      if (h3Match) {
        if (currentSection && currentSection.children) {
          currentSection.children.push({ type: 'heading3', content: h3Match[1] });
        }
        return;
      }

      // Lists
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const item = trimmed.substring(2);
        if (currentSection) {
          if (!currentSection.children) currentSection.children = [];
          currentSection.children.push({ type: 'listItem', content: item });
        }
        return;
      }

      // Code blocks
      if (trimmed.startsWith('```')) {
        if (currentSection && currentSection.children) {
          currentSection.children.push({ type: 'code', language: trimmed.substring(3).trim() || 'text', content: '' });
        }
        return;
      }

      // Regular text
      if (currentSection) {
        if (!currentSection.children) currentSection.children = [];
        currentSection.children.push({ type: 'paragraph', content: trimmed });
      } else {
        result.metadata.description = trimmed;
      }
    });

    if (currentSection) result.sections.push(currentSection);
    return result;
  }, []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setOutput(''); return; }
    try {
      const parsed = parseMarkdown(input);
      setOutput(JSON.stringify(parsed, null, 2));
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'MarkdownToJson.process'); }
  }, [input, parseMarkdown, recentInputs, setRecentInputs, reportError]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "JSON copied." }); }
    catch (error) { reportError(error as Error, 'MarkdownToJson.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `converted-${Date.now()}.json`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "JSON file downloaded." });
  }, [output, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => processInput(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [processInput]);

  const clearAll = useCallback(() => { setInput(''); setOutput(''); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) processInput(); }, 500);
    return () => clearTimeout(id);
  }, [input, processInput]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown to JSON</h1><p className="text-sm text-muted-foreground">Convert Markdown to structured JSON</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Converter</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input Markdown</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <label className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <input type="file" accept=".md,.markdown,.txt" onChange={uploadFile} className="hidden" /></label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your Markdown here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[350px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output JSON</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// JSON output will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarkdownToJson;