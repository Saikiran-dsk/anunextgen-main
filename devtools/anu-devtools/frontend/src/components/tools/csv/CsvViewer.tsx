import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, Table } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const CsvViewer: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [data, setData] = useState<string[][]>([]);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-viewer-recent', []);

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

  const processInput = useCallback(() => {
    if (!input.trim()) { setData([]); return; }
    try {
      const parsed = parseCsv(input, delimiter);
      setData(parsed);
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'CsvViewer.process'); }
  }, [input, delimiter, parseCsv, recentInputs, setRecentInputs, reportError]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => processInput(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [processInput]);

  const clearAll = useCallback(() => { setInput(''); setData([]); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) processInput(); }, 500);
    return () => clearTimeout(id);
  }, [input, processInput]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">CSV Viewer</h1><p className="text-sm text-muted-foreground">View CSV data in a table format</p></div>
        <div className="flex gap-2"><Badge variant="outline">CSV Tools</Badge><Badge variant="secondary">Viewer</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input CSV</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept=".csv,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your CSV here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Table Preview</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            {data.length > 0 ? (
              <table className="w-full border-collapse text-sm">
                <thead><tr>{data[0].map((h, i) => <th key={i} className="border p-2 bg-muted font-semibold">{h}</th>)}</tr></thead>
                <tbody>{data.slice(1, 100).map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j} className="border p-2">{cell}</td>)}</tr>)}</tbody>
              </table>
            ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground"><Table className="h-12 w-12 mr-2" />Enter CSV to view table</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><Label>Delimiter:</Label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
          <div className="flex items-center space-x-2"><input type="checkbox" id="header" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} /><Label htmlFor="header">First Row is Header</Label></div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default CsvViewer;