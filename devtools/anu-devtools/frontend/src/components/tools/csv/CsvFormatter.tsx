import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const CsvFormatter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [quoteFields, setQuoteFields] = useState<boolean>(true);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-formatter-recent', []);

  const parseCsv = useCallback((text: string, delim: string) => {
    const lines = text.trim().split('\n');
    return lines.map(line => {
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

  const formatCsv = useCallback((data: string[][], delim: string, quote: boolean) => {
    return data.map(row => row.map(field => {
      if (quote && (field.includes(delim) || field.includes('"') || field.includes('\n'))) {
        return `"${field.replace(/"/g, '""')}"`;
      }
      return field;
    }).join(delim)).join('\n');
  }, []);

  const processInput = useCallback(() => {
    if (!input.trim()) { setOutput(''); setIsValid(null); setError(null); return; }
    try {
      const parsed = parseCsv(input, delimiter);
      if (parsed.length < 1) throw new Error('No data found');
      const formatted = formatCsv(parsed, delimiter, quoteFields);
      setOutput(formatted);
      setIsValid(true);
      setError(null);
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Invalid CSV';
      setOutput('');
      setIsValid(false);
      setError(msg);
    }
  }, [input, delimiter, quoteFields, parseCsv, formatCsv, recentInputs, setRecentInputs]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "CSV copied." }); }
    catch (error) { reportError(error as Error, 'CsvFormatter.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `formatted-${Date.now()}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "CSV file downloaded." });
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
        <div><h1 className="text-2xl font-bold">CSV Formatter</h1><p className="text-sm text-muted-foreground">Format and clean CSV data</p></div>
        <div className="flex gap-2"><Badge variant="outline">CSV Tools</Badge><Badge variant="secondary">Formatter</Badge></div>
      </div>
      {isValid !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          {isValid ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
          <span className={`text-sm ${isValid ? 'text-green-700' : 'text-red-700'}`}>{isValid ? 'Valid CSV' : `Error - ${error}`}</span>
        </div>
      )}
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
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Formatted CSV</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// Formatted CSV will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><Label>Delimiter:</Label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
          <div className="flex items-center space-x-2"><input type="checkbox" id="quote" checked={quoteFields} onChange={(e) => setQuoteFields(e.target.checked)} /><Label htmlFor="quote">Quote Fields</Label></div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default CsvFormatter;