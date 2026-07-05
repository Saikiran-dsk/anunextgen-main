import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const JsonValidator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [errors, setErrors] = useState<Array<{ line: number; message: string }>>([]);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const validateJson = useCallback(() => {
    if (!input.trim()) { toast({ title: "Error", description: "Please enter JSON to validate", variant: "destructive" }); return; }
    try {
      JSON.parse(input);
      setIsValid(true);
      setErrors([]);
      toast({ title: "Valid!", description: "JSON is valid and well-formed." });
    } catch (e: any) {
      setIsValid(false);
      const match = e.message.match(/position (\d+)/);
      const position = match ? parseInt(match[1]) : 0;
      const line = input.substring(0, position).split('\n').length;
      setErrors([{ line, message: e.message }]);
      toast({ title: "Invalid JSON", description: "Please check the error details.", variant: "destructive" });
    }
  }, [input, toast]);

  const copyResults = useCallback(async () => {
    const text = isValid ? 'JSON is valid!' : `JSON is invalid:\n${errors.map(e => `Line ${e.line}: ${e.message}`).join('\n')}`;
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Validation results copied." }); }
    catch (e) { reportError(e as Error, 'JsonValidator.copy'); }
  }, [isValid, errors, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">JSON Validator</h1><p className="text-sm text-muted-foreground">Validate JSON with comprehensive error reporting</p></div>
        <div className="flex gap-2"><Badge variant="outline">JSON Tools</Badge><Badge variant="secondary">Validator</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={validateJson} disabled={!input} className="gap-2"><CheckCircle className="h-4 w-4" /> Validate</Button>
        <Button onClick={copyResults} disabled={isValid === null} variant="outline" className="gap-2"><Copy className="h-4 w-4" /> Copy Results</Button>
        <Button onClick={() => { setInput(''); setErrors([]); setIsValid(null); }} variant="outline" className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Paste JSON to validate..." className="h-[400px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle>Validation Results</CardTitle></CardHeader><CardContent>
          {isValid === null && <div className="text-center py-12 text-muted-foreground">Enter JSON and click Validate</div>}
          {isValid === true && <div className="flex flex-col items-center justify-center py-12 text-green-600"><CheckCircle className="h-16 w-16 mb-4" /><p className="text-xl font-semibold">Valid JSON!</p><p className="text-sm text-muted-foreground">The JSON is well-formed and syntactically correct.</p></div>}
          {isValid === false && <div className="space-y-4">
            <div className="flex items-center gap-3 text-red-600"><XCircle className="h-8 w-8" /><div><p className="font-semibold">Invalid JSON</p><p className="text-sm text-muted-foreground">The JSON has syntax errors.</p></div></div>
            {errors.map((err, i) => <div key={i} className="p-4 bg-red-50 border border-red-200 rounded"><div className="flex items-start gap-2"><AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" /><div><p className="font-medium">Line {err.line}</p><p className="text-sm text-red-700">{err.message}</p></div></div></div>)}
          </div>}
        </CardContent></Card>
      </div>
    </div>
  );
};

export default JsonValidator;