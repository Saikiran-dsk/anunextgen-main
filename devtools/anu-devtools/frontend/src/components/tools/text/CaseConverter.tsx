import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Type } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const CaseConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [caseType, setCaseType] = useState<string>('camelCase');

  const toCamelCase = (str: string) => str.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase());
  const toPascalCase = (str: string) => { const c = toCamelCase(str); return c.charAt(0).toUpperCase() + c.slice(1); };
  const toSnakeCase = (str: string) => str.replace(/[^a-zA-Z0-9]+/g, '_').toLowerCase().replace(/^_|_$/g, '');
  const toKebabCase = (str: string) => str.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase().replace(/^- | -$/g, '');
  const toConstantCase = (str: string) => str.replace(/[^a-zA-Z0-9]+/g, '_').toUpperCase().replace(/^_|_$/g, '');
  const toSentenceCase = (str: string) => str.toLowerCase().replace(/(^\s*\w|[.!?]\s+\w)/g, c => c.toUpperCase());
  const toTitleCase = (str: string) => str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  const convert = useCallback(() => {
    if (!input) return;
    try {
      switch (caseType) {
        case 'camelCase': setOutput(toCamelCase(input)); break;
        case 'pascalCase': setOutput(toPascalCase(input)); break;
        case 'snake_case': setOutput(toSnakeCase(input)); break;
        case 'kebab-case': setOutput(toKebabCase(input)); break;
        case 'SCREAMING_SNAKE': setOutput(toConstantCase(input)); break;
        case 'Sentence case': setOutput(toSentenceCase(input)); break;
        case 'Title Case': setOutput(toTitleCase(input)); break;
        case 'UPPERCASE': setOutput(input.toUpperCase()); break;
        case 'lowercase': setOutput(input.toLowerCase()); break;
        default: setOutput(input);
      }
    } catch (e) {
      reportError(e as Error, 'CaseConverter.convert');
    }
  }, [input, caseType, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Converted text copied." }); }
    catch (error) { reportError(error as Error, 'CaseConverter.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Case Converter</h1><p className="text-sm text-muted-foreground">Convert text between different case formats</p></div>
        <div className="flex gap-2"><Badge variant="outline">Text & String</Badge><Badge variant="secondary">Case</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><label className="text-sm mb-1 block">Target Case</label><select value={caseType} onChange={(e) => setCaseType(e.target.value)} className="border rounded px-3 py-2"><option value="camelCase">camelCase</option><option value="pascalCase">PascalCase</option><option value="snake_case">snake_case</option><option value="kebab-case">kebab-case</option><option value="SCREAMING_SNAKE">SCREAMING_SNAKE</option><option value="Sentence case">Sentence case</option><option value="Title Case">Title Case</option><option value="UPPERCASE">UPPERCASE</option><option value="lowercase">lowercase</option></select></div>
        <Button onClick={convert} disabled={!input} className="gap-2"><Type className="h-4 w-4" /> Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to convert..." className="h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Output ({caseType})</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Converted text will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default CaseConverter;