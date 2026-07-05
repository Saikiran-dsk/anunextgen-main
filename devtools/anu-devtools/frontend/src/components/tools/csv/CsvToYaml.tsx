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

const CsvToYaml: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [delimiter, setDelimiter] = useState<string>(',');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-to-yaml-recent', []);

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
      let yaml = '';
      
      if (hasHeader && parsed.length > 1) {
        const headers = parsed[0];
        yaml += '# CSV to YAML Conversion\n';
        yaml += 'data:\n';
        
        for (let i = 1; i < parsed.length; i++) {
          headers.forEach((h, j) => {
            const value = parsed[i][j] || '';
            yaml += `  - ${h}: "${value}"\n`;
          });
        }
      } else {
        yaml += '# CSV to YAML Conversion\n';
        yaml += 'data:\n';
        parsed.forEach(row => {
          row.forEach((field, idx) => {
            yaml += `  - field${idx + 1}: "${field}"\n`;
          });
        });
      }
      
      setOutput(yaml);
      
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) { reportError(e as Error, 'CsvToYaml.convert'); }
  }, [input, delimiter, hasHeader, parseCsv, recentInputs, setRecentInputs, reportError]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "YAML copied." }); }
    catch (error) { reportError(error as Error, 'CsvToYaml.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/yaml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `converted-${Date.now()}.yaml`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "YAML file downloaded." });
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
        <div><h1 className="text-2xl font-bold">CSV to YAML Converter</h1><p className="text-sm text-muted-foreground">Convert CSV to YAML format</p></div>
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
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output YAML</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// YAML output will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-6 flex-wrap">
          <div className="flex items-center gap-2"><Label>Delimiter:</Label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
          <div className="flex items-center space-x-2"><input type="checkbox" id="header" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} /><Label htmlFor="header">First Row is Header</Label></div>
        </div></CardContent>
      </Card>
    </div>
  );
};

export default CsvToYaml;