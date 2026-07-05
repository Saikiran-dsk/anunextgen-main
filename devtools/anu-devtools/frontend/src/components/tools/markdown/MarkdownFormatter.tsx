import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownFormatter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-formatter-recent', []);

  const formatMarkdown = useCallback((text: string) => {
    let formatted = text;
    // Normalize headers
    formatted = formatted.replace(/^(#{1,6})\s+(.+)$/gm, (_, hashes, content) => `${hashes} ${content.trim()}`);
    // Normalize bold/italic
    formatted = formatted.replace(/\*\*(.+?)\*\*/g, '**$1**');
    formatted = formatted.replace(/\*(.+?)\*/g, '*$1*');
    // Normalize links
    formatted = formatted.replace(/\[(.+?)\]\((.+?)\)/g, '[$1]($2)');
    // Normalize lists - ensure consistent indentation
    formatted = formatted.replace(/^(\s*)[-*+]\s+/gm, '$1- ');
    // Normalize code blocks
    formatted = formatted.replace(/```(\w*)\n([\s\S]*?)```/g, (match, lang, code) => {
      return '```' + lang + '\n' + code.trim() + '\n```';
    });
    // Remove multiple blank lines
    formatted = formatted.replace(/\n{3,}/g, '\n\n');
    // Trim trailing whitespace
    formatted = formatted.replace(/\s+$/gm, '');
    return formatted.trim();
  }, []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setOutput(''); return; }
    try {
      const formatted = formatMarkdown(input);
      setOutput(formatted);
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
      toast({ title: "Formatted!", description: "Markdown has been formatted." });
    } catch (e) { reportError(e as Error, 'MarkdownFormatter.process'); }
  }, [input, formatMarkdown, recentInputs, setRecentInputs, toast, reportError]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Markdown copied." }); }
    catch (error) { reportError(error as Error, 'MarkdownFormatter.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `formatted-${Date.now()}.md`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "Markdown file downloaded." });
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
        <div><h1 className="text-2xl font-bold">Markdown Formatter</h1><p className="text-sm text-muted-foreground">Format and clean Markdown documents</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Formatter</Badge></div>
      </div>
      <div className="flex items-center gap-2 text-green-600"><CheckCircle className="h-4 w-4" /><span className="text-sm">Auto-formats on input</span></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input Markdown</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <input id="upload" type="file" accept=".md,.markdown,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your Markdown here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[350px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Formatted Markdown</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// Formatted Markdown will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarkdownFormatter;