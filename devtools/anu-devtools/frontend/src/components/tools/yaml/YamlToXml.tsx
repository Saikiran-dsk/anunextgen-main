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

const parseYaml = (text: string): any => {
  const lines = text.split('\n').filter(line => line.trim() && !line.trim().startsWith('#'));
  const result: any = {};
  let currentKey = '';
  let currentArray: any[] = [];
  let inArray = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('- ')) {
      if (!inArray) { inArray = true; currentArray = []; }
      const value = trimmed.substring(2).trim();
      if (value === 'true') currentArray.push(true);
      else if (value === 'false') currentArray.push(false);
      else if (!isNaN(Number(value))) currentArray.push(Number(value));
      else currentArray.push(value.replace(/['"]/g, ''));
      continue;
    }
    if (inArray && currentKey) { result[currentKey] = [...currentArray]; inArray = false; currentArray = []; }
    const colonIndex = trimmed.indexOf(':');
    if (colonIndex > 0) {
      const key = trimmed.substring(0, colonIndex).trim();
      const value = trimmed.substring(colonIndex + 1).trim();
      if (value === '' || value === '|' || value === '>') { currentKey = key; inArray = false; }
      else {
        if (value === 'true') result[key] = true;
        else if (value === 'false') result[key] = false;
        else if (value === 'null' || value === '~') result[key] = null;
        else if (!isNaN(Number(value))) result[key] = Number(value);
        else result[key] = value.replace(/['"]/g, '');
      }
    }
  }
  if (inArray && currentKey && currentArray.length > 0) result[currentKey] = currentArray;
  return result;
};

const jsonToXml = (obj: any, rootName: string = 'root', indent: number = 0): string => {
  const spaces = '  '.repeat(indent);
  let xml = '';
  
  if (obj === null || obj === undefined) return `${spaces}<${rootName}/>`;
  if (typeof obj !== 'object') return `${spaces}<${rootName}>${String(obj)}</${rootName}>`;
  
  if (Array.isArray(obj)) {
    xml += obj.map(item => jsonToXml(item, rootName, indent)).join('\n');
    return xml;
  }
  
  xml += `${spaces}<${rootName}>\n`;
  for (const [key, value] of Object.entries(obj)) {
    if (Array.isArray(value)) {
      value.forEach(item => {
        xml += jsonToXml(item, key, indent + 1) + '\n';
      });
    } else {
      xml += jsonToXml(value, key, indent + 1) + '\n';
    }
  }
  xml += `${spaces}</${rootName}>`;
  return xml;
};

const YamlToXml: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [isValid, setIsValid] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rootElement, setRootElement] = useState<string>('root');
  const [recentInputs, setRecentInputs] = useLocalStorage<string[]>('yaml-to-xml-recent', []);

  const convert = useCallback(() => {
    if (!input.trim()) { setOutput(''); setIsValid(null); setError(null); return; }
    try {
      const parsed = parseYaml(input);
      const xmlDeclaration = '<?xml version="1.0" encoding="UTF-8"?>\n';
      const xmlContent = jsonToXml(parsed, rootElement);
      setOutput(xmlDeclaration + xmlContent);
      setIsValid(true);
      setError(null);
      if (!recentInputs.includes(input)) {
        const newRecent = [input, ...recentInputs].slice(0, 10);
        setRecentInputs(newRecent);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Conversion failed';
      setOutput('');
      setIsValid(false);
      setError(msg);
    }
  }, [input, rootElement, recentInputs, setRecentInputs]);

  const copyOutput = useCallback(async () => {
    if (!output) return;
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "XML copied." }); }
    catch (error) { reportError(error as Error, 'YamlToXml.copy'); }
  }, [output, toast, reportError]);

  const downloadOutput = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `converted-${Date.now()}.xml`;
    document.body.appendChild(link); link.click(); document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "XML file downloaded." });
  }, [output, toast]);

  const uploadFile = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setInput(ev.target?.result as string); setTimeout(() => convert(), 100); };
    reader.readAsText(file); e.target.value = '';
  }, [convert]);

  const clearAll = useCallback(() => { setInput(''); setOutput(''); setIsValid(null); setError(null); }, []);

  React.useEffect(() => {
    const id = setTimeout(() => { if (input) convert(); }, 500);
    return () => clearTimeout(id);
  }, [input, convert]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">YAML to XML Converter</h1><p className="text-sm text-muted-foreground">Convert YAML to XML format</p></div>
        <div className="flex gap-2"><Badge variant="outline">YAML Tools</Badge><Badge variant="secondary">Converter</Badge></div>
      </div>
      {isValid !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          {isValid ? <CheckCircle className="h-4 w-4 text-green-600" /> : <AlertCircle className="h-4 w-4 text-red-600" />}
          <span className={`text-sm ${isValid ? 'text-green-700' : 'text-red-700'}`}>{isValid ? 'Converted successfully' : `Error - ${error}`}</span>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Input YAML</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept=".yaml,.yml,.txt" onChange={uploadFile} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent><Textarea placeholder="Paste your YAML here..." value={input} onChange={(e) => setInput(e.target.value)} className="min-h-[350px] font-mono text-sm" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output XML</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadOutput} disabled={!output} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[350px] w-full rounded-md border"><pre className="p-4 font-mono text-sm whitespace-pre-wrap">{output || '// XML output will appear here'}</pre></ScrollArea></CardContent>
        </Card>
      </div>
      <Card><CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent><div className="flex items-center gap-4"><Label>Root Element:</Label>
          <Input value={rootElement} onChange={(e) => setRootElement(e.target.value)} className="w-40" /></div></CardContent>
      </Card>
    </div>
  );
};

export default YamlToXml;