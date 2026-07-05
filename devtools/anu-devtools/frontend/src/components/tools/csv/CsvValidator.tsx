import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

interface ValidationError { line: number; message: string; type: 'error' | 'warning'; }

const CsvValidator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [stats, setStats] = useState({ lines: 0, fields: 0, emptyFields: 0 } | null>(null);
  const [delimiter, setDelimiter] = useState<string>(',');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('csv-validator-recent', []);

  const validate = useCallback(() => {
    if (!input.trim()) { setErrors([]); setStats(null); return; }
    const lines = input.trim().split('\n');
    const validationErrors: ValidationError[] = [];
    let totalFields = 0;
    let emptyFields = 0;
    let expectedCols = 0;

    lines.forEach((line, idx) => {
      const fields = line.split(delimiter);
      if (idx === 0 && hasHeader) { expectedCols = fields.length; return; }
      if (expectedCols === 0) expectedCols = fields.length;
      
      totalFields += fields.length;
      fields.forEach(f => { if (!f.trim()) emptyFields++; });
      
      if (fields.length !== expectedCols) {
        validationErrors.push({ line: idx + 1, message: `Expected ${expectedCols} fields, found ${fields.length}`, type: 'error' });
      }
      
      // Check for unclosed quotes
      const quoteCount = (line.match(/"/g) || []).length;
      if (quoteCount % 2 !== 0) {
        validationErrors.push({ line: idx + 1, message: 'Unclosed quote detected', type: 'error' });
      }
      
      // Check for empty lines
      if (!line.trim()) {
        validationErrors.push({ line: idx + 1, message: 'Empty line', type: 'warning' });
      }
    });

    setErrors(validationErrors);
    setStats({ lines: lines.length - (hasHeader ? 1 : 0), fields: totalFields, emptyFields });
    
    if (validationErrors.filter(e => e.type === 'error').length === 0) {
      toast({ title: "Validation Complete", description: "CSV is valid!" });
    }
  }, [input, delimiter, hasHeader, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => validate(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [validate]);

  const clearAll = useCallback(() => { setInput(''); setErrors([]); setStats(null); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) validate(); }, 500);
    return () => clearTimeout(id);
  }, [input, validate]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">CSV Validator</h1><p className="text-sm text-muted-foreground">Validate CSV structure and syntax</p></div>
        <div className="flex gap-2"><Badge variant="outline">CSV Tools</Badge><Badge variant="secondary">Validator</Badge></div>
      </div>
      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{stats.lines}</div><div className="text-sm text-muted-foreground">Data Rows</div></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{stats.fields}</div><div className="text-sm text-muted-foreground">Total Fields</div></CardContent></Card>
          <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-yellow-600">{stats.emptyFields}</div><div className="text-sm text-muted-foreground">Empty Fields</div></CardContent></Card>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input CSV</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept=".csv,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your CSV here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[300px] font-mono text-sm" /><Button onClick={validate} className="w-full mt-4">Validate CSV</Button></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Validation Results</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            {errors.length > 0 ? errors.map((err, i) => (
              <div key={i} className={`p-2 flex items-center gap-2 ${err.type === 'error' ? 'bg-red-50' : 'bg-yellow-50'}`}>
                {err.type === 'error' ? <AlertCircle className="h-4 w-4 text-red-500" /> : <AlertTriangle className="h-4 w-4 text-yellow-500" />}
                <span className="text-sm">Line {err.line}: {err.message}</span>
              </div>
            )) : <div className="h-[300px] flex items-center justify-center text-green-600"><CheckCircle className="h-12 w-12 mr-2" /> No errors found!</div>}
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

export default CsvValidator;