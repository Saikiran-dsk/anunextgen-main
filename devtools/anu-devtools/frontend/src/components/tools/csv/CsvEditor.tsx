import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, Download, Upload, RefreshCw, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const CsvEditor: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [data, setData] = useState<string[][]>([]);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-editor-recent', []);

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
    } catch (e) { reportError(e as Error, 'CsvEditor.process'); }
  }, [input, delimiter, parseCsv, reportError]);

  const updateCell = useCallback((rowIdx: number, colIdx: number, value: string) => {
    setData(prev => prev.map((row, i) => i === rowIdx ? row.map((cell, j) => j === colIdx ? value : cell) : row));
  }, []);

  const addRow = useCallback(() => {
    const cols = data[0]?.length || 3;
    setData(prev => [...prev, Array(cols).fill('')]);
  }, [data]);

  const deleteRow = useCallback((rowIdx: number) => {
    setData(prev => prev.filter((_, i) => i !== rowIdx));
  }, []);

  const exportCsv = useCallback(() => {
    const csv = data.map(row => row.join(delimiter)).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `edited-${Date.now()}.csv`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "CSV file downloaded." });
  }, [data, delimiter, toast]);

  const copyCsv = useCallback(async () => {
    const csv = data.map(row => row.join(delimiter)).join('\n');
    try { await navigator.clipboard.writeText(csv); toast({ title: "Copied!", description: "CSV copied." }); }
    catch (error) { reportError(error as Error, 'CsvEditor.copy'); }
  }, [data, delimiter, toast, reportError]);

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
        <div><h1 className="text-2xl font-bold">CSV Editor</h1><p className="text-sm text-muted-foreground">Edit CSV data in a spreadsheet-like interface</p></div>
        <div className="flex gap-2"><Badge variant="outline">CSV Tools</Badge><Badge variant="secondary">Editor</Badge></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Button variant="outline" size="sm" onClick={addRow} className="gap-2"><Plus className="h-4 w-4" /> Add Row</Button>
        <Button variant="outline" size="sm" onClick={copyCsv} disabled={data.length === 0} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
        <Button variant="outline" size="sm" onClick={exportCsv} disabled={data.length === 0} className="gap-2"><Download className="h-4 w-4" /> Export</Button>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept=".csv,.txt" onChange={uploadFile} className="hidden" /></Label>
      </div>
      <Card>
        <CardHeader><CardTitle>CSV Editor</CardTitle></CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px] w-full rounded-md border">
            {data.length > 0 ? (
              <table className="w-full border-collapse text-sm">
                <thead><tr>
                  <th className="border p-2 bg-muted w-16">Action</th>
                  {data[0].map((_, i) => <th key={i} className="border p-2 bg-muted"><Input value={`Col ${i + 1}`} readOnly className="w-24 text-center" /></th>)}
                </tr></thead>
                <tbody>
                  {data.map((row, rowIdx) => (
                    <tr key={rowIdx}>
                      <td className="border p-2 text-center">
                        <Button variant="ghost" size="sm" onClick={() => deleteRow(rowIdx)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                      </td>
                      {row.map((cell, colIdx) => (
                        <td key={colIdx} className="border p-1">
                          <Input value={cell} onChange={(e) => updateCell(rowIdx, colIdx, e.target.value)} className="w-24 text-center" />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <div className="h-[400px] flex items-center justify-center text-muted-foreground">Enter CSV data to edit</div>}
          </ScrollArea>
        </CardContent>
      </Card>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6">
          <div className="flex items-center gap-2"><Label>Delimiter:</Label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
          <div className="flex items-center space-x-2"><input type="checkbox" id="header" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} /><Label htmlFor="header">First Row is Header</Label></div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default CsvEditor;