import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Download, Upload, RefreshCw, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownToWord: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [preview, setPreview] = useState<string>('');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-to-word-recent', []);

  const convertToHtml = useCallback((text: string) => {
    let html = text;
    html = html.replace(/^######\s+(.+)$/gm, '<h6>$1</h6>');
    html = html.replace(/^#####\s+(.+)$/gm, '<h5>$1</h5>');
    html = html.replace(/^####\s+(.+)$/gm, '<h4>$1</h4>');
    html = html.replace(/^###\s+(.+)$/gm, '<h3>$1</h3>');
    html = html.replace(/^##\s+(.+)$/gm, '<h2>$1</h2>');
    html = html.replace(/^#\s+(.+)$/gm, '<h1>$1</h1>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    html = html.replace(/\*(.+?)\*/g, '<i>$1</i>');
    html = html.replace(/~~(.+?)~~/g, '<s>$1</s>');
    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" />');
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre style="background:#f4f4f4;padding:12px;border-radius:4px"><code>$2</code></pre>');
    html = html.replace(/`(.+?)`/g, '<code style="background:#f4f4f4;padding:2px 6px;border-radius:3px">$1</code>');
    html = html.replace(/^\s*-\s+(.+)$/gm, '<li style="margin-left:360pt">• $1</li>');
    html = html.replace(/\n\n/g, '</p><p>');
    html = '<p>' + html + '</p>';
    html = html.replace(/<p><\/p>/g, '');
    html = html.replace(/<p><(h[1-6]|pre)/g, '<$1');
    html = html.replace(/<\/(h[1-6]|pre)><p>/g, '</$1>');
    return html.trim();
  }, []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setPreview(''); return; }
    try {
      setPreview(convertToHtml(input));
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'MarkdownToWord.process'); }
  }, [input, convertToHtml, recentInputs, setRecentInputs, reportError]);

  const exportWord = useCallback(() => {
    if (!preview) return;
    const header = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>Export HTML to Word Document with JavaScript</title></head><body>';
    const footer = '</body></html>';
    const sourceHTML = header + preview + footer;
    const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
    const link = document.createElement('a');
    link.href = source;
    link.download = `document-${Date.now()}.doc`;
    link.click();
    toast({ title: "Downloaded!", description: "Word document downloaded." });
  }, [preview, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => processInput(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [processInput]);

  const clearAll = useCallback(() => { setInput(''); setPreview(''); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) processInput(); }, 500);
    return () => clearTimeout(id);
  }, [input, processInput]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Markdown to Word</h1><p className="text-sm text-muted-foreground">Convert Markdown to Word document</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">Word</Badge></div>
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
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Document Preview</span>
            <Button variant="outline" size="sm" onClick={exportWord} disabled={!preview} className="gap-2"><Download className="h-4 w-4" /> Export Word</Button>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border p-4">
            {preview ? <div dangerouslySetInnerHTML={{ __html: preview }} /> :
              <div className="h-[350px] flex items-center justify-center text-muted-foreground"><FileText className="h-12 w-12 mr-2" />Enter Markdown to preview</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default MarkdownToWord;