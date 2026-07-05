import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const CsvToJson: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [delimiter, setDelimiter] = useState<string>(',');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [indentSize, setIndentSize] = useState<number>(2);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-to-json-recent', []);

  const parseCsv = useCallback((text: string, delim: string) => {
    return text.trim().split('\n').map(line => {
      const fields: string[] = [];
      let current = '';
      let inQuotes = false;
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') { inQuotes = !inQuotes; }
        else if (char === delim && !inQuotes) { fields.push(current.trim()); current = ''; }
        else { current += char; }
      }
      fields.push(current.trim());
      return fields;
    });
  }, []);

  const convert = useCallback(() => {
    if (!input.trim()) { setOutput(''); return; }
    try {
      const parsed = parseCsv(input, delimiter);
      if (hasHeader && parsed.length > 1) {
        const headers = parsed[0];
        const data = parsed.slice(1).map(row => {
          const obj: any = {};
          headers.forEach((h, i) => {
            let val: any = row[i] || '';
            if (val === 'true') val = true;
            else if (val === 'false') val = false;
            else if (!isNaN(val) && val !== '') val = Number(val);
            obj[h] = val;
          });
          return obj;
        });
        setOutput(JSON.stringify(data, null, indentSize));
      } else {
        setOutput(JSON.stringify(parsed, null, indentSize));
      }
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'CsvToJson.convert'); }
  }, [input, delimiter, hasHeader, indentSize, parseCsv, recentInputs, setRecentInputs, reportError]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "JSON copied." }); }
    catch (error) { reportError(error as Error, 'CsvToJson.copy'); }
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
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => convert(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [convert]);

  const clearAll = useCallback(() => { setInput(''); setOutput(''); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) convert(); }, 500);
    return () => clearTimeout(id);
  }, [input, convert]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">CSV to JSON Converter</h1><p className="text-sm text-muted-foreground">Convert CSV to JSON format</p></div>
        <div className="flex gap-2"><Badge variant="outline">CSV Tools</Badge><Badge variant="secondary">Converter</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input CSV</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept=".csv,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your CSV here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[350px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output JSON</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// JSON output will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2"><Label>Delimiter:</Label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
          <div className="flex items-center gap-2"><Label>Indent:</Label><Input type="number" min="1" max="8" value={indentSize} onChange={(e) => setIndentSize(parseInt(e.target.value))} className="w-20" /></div>
          <div className="flex items-center space-x-2"><input type="checkbox" id="header" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} /><Label htmlFor="header">First Row is Header</Label></div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default CsvToJson;