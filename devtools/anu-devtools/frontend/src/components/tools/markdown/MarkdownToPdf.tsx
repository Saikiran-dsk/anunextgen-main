import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Download, Upload, RefreshCw, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MarkdownToPdf: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [preview, setPreview] = useState<string>('');
  const [pageSize, setPageSize] = useState<string>('A4');
  const [orientation, setOrientation] = useState<string>('portrait');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('md-to-pdf-recent', []);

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
    html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');
    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img src="$2" alt="$1" style="max-width:100%" />');
    html = html.replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');
    html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre style="background:#f4f4f4;padding:12px;border-radius:4px"><code>$2</code></pre>');
    html = html.replace(/`(.+?)`/g, '<code style="background:#f4f4f4;padding:2px 6px;border-radius:3px">$1</code>');
    html = html.replace(/^\s*-\s+(.+)$/gm, '<li style="margin-left:20px">• $1</li>');
    html = html.replace(/\n\n/g, '</p><p style="margin:16px 0">');
    html = '<p style="margin:16px 0">' + html + '</p>';
    html = html.replace(/<p style="margin:16px 0"><\/p>/g, '');
    html = html.replace(/<p style="margin:16px 0"><(h[1-6]|pre)/g, '<$1');
    html = html.replace(/<\/(h[1-6]|pre)><p style="margin:16px 0">/g, '</$1>');
    return html.trim();
  }, []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setPreview(''); return; }
    try {
      setPreview(renderMarkdown(input));
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'MarkdownToPdf.process'); }
  }, [input, renderMarkdown, recentInputs, setRecentInputs, reportError]);

  const exportPdf = useCallback(() => {
    if (!preview) return;
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Markdown Export</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            h1 { font-size: 2em; border-bottom: 2px solid #333; padding-bottom: 8px; }
            h2 { font-size: 1.5em; border-bottom: 1px solid #ddd; padding-bottom: 6px; }
            code { background: #f4f4f4; padding: 2px 6px; border-radius: 3px; }
            pre { background: #f4f4f4; padding: 12px; border-radius: 4px; overflow-x: auto; }
            img { max-width: 100%; }
            @media print { body { padding: 20px; } }
          </style>
        </head>
        <body>${preview}</body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => { printWindow.print(); }, 500);
    }
    toast({ title: "PDF Export", description: "Print dialog opened. Save as PDF." });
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
        <div><h1 className="text-2xl font-bold">Markdown to PDF</h1><p className="text-sm text-muted-foreground">Convert Markdown to PDF document</p></div>
        <div className="flex gap-2"><Badge variant="outline">Markdown Tools</Badge><Badge variant="secondary">PDF</Badge></div>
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
          <CardHeader><CardTitle className="flex items-center justify-between"><span>PDF Preview</span>
            <Button variant="outline" size="sm" onClick={exportPdf} disabled={!preview} className="gap-2"><Download className="h-4 w-4" /> Export PDF</Button>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border p-4 bg-white">
            {preview ? <div dangerouslySetInnerHTML={{ __html: preview }} /> :
              <div className="h-[350px] flex items-center justify-center text-muted-foreground"><FileText className="h-12 w-12 mr-2" />Enter Markdown to preview</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>PDF Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><Label>Page Size:</Label>
            <select value={pageSize} onChange={(e) => setPageSize(e.target.value)} className="border rounded px-2 py-1"><option value="A4">A4</option><option value="Letter">Letter</option><option value="Legal">Legal</option></select>
          </div>
          <div className="flex items-center gap-2"><Label>Orientation:</Label>
            <select value={orientation} onChange={(e) => setOrientation(e.target.value)} className="border rounded px-2 py-1"><option value="portrait">Portrait</option><option value="landscape">Landscape</option></select>
          </div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default MarkdownToPdf;