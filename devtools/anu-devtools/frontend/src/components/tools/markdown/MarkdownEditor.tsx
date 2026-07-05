import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw, Bold, Italic, Link, Code, List, Heading } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownEditor: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-editor-recent', []);

  const renderMarkdown = useCallback((text: string) => {
    let html = text;
    html = html.replace(/^######\s+(.+)$/gm, '<h6>$1</h6>');
    html = html.replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^####\s+(.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" class="max-w-full" />');
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-blue-600 underline">$1</a>');
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-muted p-4 rounded"><code>$2</code></pre>');
    html = html.replace(/`(.+?)`/g, '<code class="bg-muted px-1 rounded">$1</code>');
    html = html.replace(/^\s*-\s+(.+)$/gm, '<li class="ml-4">• $1</li>');
    html = html.replace(/\n\n/g, '</p><p class="my-4">');
    html = '<p class="my-4">' + html + '</p>';
    html = html.replace(/<p class="my-4"><\/p>/g, '');
    html = html.replace(/<p class="my-4"><(h[1-6]|pre|ul|ol)/g, '<$1');
    html = html.replace(/<\/(h[1-6]|pre|ul|ol)><\/p>/g, '</$1>');
    return html;
  }, []);

  const insertText = useCallback((before: string, after: string = '') => {
    const textarea = document.querySelector('textarea');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = input.substring(start, end);
    const newText = input.substring(0, start) + before + selected + after + input.substring(end);
    setInput(newText);
  }, [input]);

  const copyOutput = useCallback(async () => {
    if (!input) return;
    try { await navigator.clipboard.writeText(input); toast({ title: "Copied!", description: "Markdown copied." }); }
    catch (error) { reportError(error as Error, 'MarkdownEditor.copy'); }
  }, [input, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!input) return;
    const blob = new Blob([input], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `document-${Date.now()}.md`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "Markdown file downloaded." });
  }, [input, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); };
    reader.readAsText(file); e.target.value = '';
  }, []);

  const clearAll = useCallback(() => { setInput(''); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown Editor</h1><p className="text-sm text-muted-foreground">Edit Markdown with live preview</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Editor</Badge></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" size="sm" onClick={() => insertText('**', '**')} className="gap-2"><Bold className="h-4 w-4" /> Bold</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('*', '*')} className="gap-2"><Italic className="h-4 w-4" /> Italic</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('# ')} className="gap-2"><Heading className="h-4 w-4" /> H1</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('## ')} className="gap-2"><Heading className="h-4 w-4" /> H2</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('- ')} className="gap-2"><List className="h-4 w-4" /> List</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('[', '](url)')} className="gap-2"><Link className="h-4 w-4" /> Link</Button>
        <Button variant="outline" size="sm" onClick={() => insertText('`', '`')} className="gap-2"><Code className="h-4 w-4" /> Code</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Editor</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Button variant="outline" size="sm" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <input id="upload" type="file" accept=".md,.markdown,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Write your Markdown here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[400px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[400px] w-full rounded-md border p-4">
            {input ? <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: renderMarkdown(input) }} /> :
              <div className="h-[400px] flex items-center justify-center text-muted-foreground">Start writing to see preview</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarkdownEditor;