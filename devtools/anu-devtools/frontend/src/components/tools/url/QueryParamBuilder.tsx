import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, Link } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const QueryParamBuilder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [baseUrl, setBaseUrl] = useState<string>('');
  const [params, setParams] = useState<{ key: string; value: string }[]>([{ key: '', value: '' }]);
  const [result, setResult] = useState<string>('');

  const addParam = useCallback(() => {
    setParams([...params, { key: '', value: '' }]);
  }, [params]);

  const removeParam = useCallback((index: number) => {
    setParams(params.filter((_, i) => i !== index));
  }, [params]);

  const updateParam = useCallback((index: number, field: 'key' | 'value', value: string) => {
    const newParams = [...params];
    newParams[index][field] = value;
    setParams(newParams);
  }, [params]);

  const build = useCallback(() => {
    if (!baseUrl) {
      toast({ title: "Error", description: "Enter a base URL", variant: "destructive" });
      return;
    }
    try {
      const validParams = params.filter(p => p.key.trim());
      if (validParams.length === 0) {
        setResult(baseUrl);
        return;
      }
      const url = new URL(baseUrl);
      validParams.forEach(p => url.searchParams.append(p.key, p.value));
      setResult(url.toString());
    } catch (e) {
      toast({ title: "Error", description: "Invalid URL format", variant: "destructive" });
      reportError(e as Error, 'QueryParamBuilder.build');
    }
  }, [baseUrl, params, toast, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "URL copied." }); }
    catch (error) { reportError(error as Error, 'QueryParamBuilder.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Query Parameter Builder</h1><p className="text-sm text-muted-foreground">Build URLs with query parameters</p></div>
        <div className="flex gap-2"><Badge variant="outline">URL & Web</Badge><Badge variant="secondary">Builder</Badge></div>
      </div>
      <div className="space-y-4">
        <div><Label>Base URL</Label><Input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder="https://api.example.com/endpoint" /></div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><Label>Query Parameters</Label><Button variant="outline" size="sm" onClick={addParam} className="gap-2"><Plus className="h-3 w-3" /> Add Param</Button></div>
          {params.map((param, index) => (
            <div key={index} className="flex gap-2 items-center">
              <Input value={param.key} onChange={(e) => updateParam(index, 'key', e.target.value)} placeholder="key" className="flex-1" />
              <span className="text-muted-foreground">=</span>
              <Input value={param.value} onChange={(e) => updateParam(index, 'value', e.target.value)} placeholder="value" className="flex-1" />
              {params.length > 1 && <Button variant="outline" size="sm" onClick={() => removeParam(index)}><Trash2 className="h-4 w-4" /></Button>}
            </div>
          ))}
        </div>
        <div className="flex gap-4">
          <Button onClick={build} disabled={!baseUrl} className="gap-2"><Link className="h-4 w-4" /> Build URL</Button>
          <Button variant="outline" size="sm" onClick={() => { setBaseUrl(''); setParams([{ key: '', value: '' }]); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        </div>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Built URL</span><Button variant="outline" size="sm" onClick={copyValue} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{result}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default QueryParamBuilder;