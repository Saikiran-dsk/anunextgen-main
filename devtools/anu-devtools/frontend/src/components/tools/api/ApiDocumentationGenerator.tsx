import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ApiDocumentationGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [endpoints, setEndpoints] = useState<{ method: string; path: string; description: string; params: string }[]>([
    { method: 'GET', path: '/api/resource', description: '', params: '' }
  ]);
  const [apiName, setApiName] = useState<string>('My API');
  const [version, setVersion] = useState<string>('1.0.0');

  const addEndpoint = useCallback(() => {
    setEndpoints([...endpoints, { method: 'GET', path: '/api/', description: '', params: '' }]);
  }, [endpoints]);

  const removeEndpoint = useCallback((index: number) => {
    setEndpoints(endpoints.filter((_, i) => i !== index));
  }, [endpoints]);

  const updateEndpoint = useCallback((index: number, field: string, value: string) => {
    const newEndpoints = [...endpoints];
    newEndpoints[index] = { ...newEndpoints[index], [field]: value };
    setEndpoints(newEndpoints);
  }, [endpoints]);

  const generateDocs = useCallback(() => {
    const validEndpoints = endpoints.filter(e => e.path.trim());
    if (validEndpoints.length === 0) {
      toast({ title: "Error", description: "Add at least one endpoint", variant: "destructive" });
      return null;
    }
    const docs = `# ${apiName} API Documentation\n\n**Version:** ${version}\n\n## Endpoints\n\n${validEndpoints.map(e => `### ${e.method} ${e.path}\n\n${e.description || 'No description'}\n\n${e.params ? `**Parameters:**\n${e.params}` : ''}`).join('\n\n')}`;
    return docs;
  }, [endpoints, apiName, version, toast]);

  const exportDocs = useCallback(async () => {
    const docs = generateDocs();
    if (!docs) return;
    try { await navigator.clipboard.writeText(docs); toast({ title: "Copied!", description: "Documentation copied." }); }
    catch (error) { reportError(error as Error, 'ApiDocumentationGenerator.export'); }
  }, [generateDocs, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">API Documentation Generator</h1><p className="text-sm text-muted-foreground">Generate API documentation from endpoints</p></div>
        <div className="flex gap-2"><Badge variant="outline">API & Integration</Badge><Badge variant="secondary">Docs</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>API Name</Label><Input value={apiName} onChange={(e) => setApiName(e.target.value)} placeholder="My API" className="w-48" /></div>
        <div><Label>Version</Label><Input value={version} onChange={(e) => setVersion(e.target.value)} placeholder="1.0.0" className="w-32" /></div>
        <Button onClick={addEndpoint} className="gap-2"><Plus className="h-4 w-4" /> Add Endpoint</Button>
        <Button onClick={exportDocs} className="gap-2"><FileText className="h-4 w-4" /> Generate Docs</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ScrollArea className="h-[500px]">
          {endpoints.map((endpoint, index) => (
            <Card key={index} className="mb-4"><CardContent className="pt-4 space-y-3">
              <div className="flex gap-2">
                <select value={endpoint.method} onChange={(e) => updateEndpoint(index, 'method', e.target.value)} className="border rounded px-2 py-2 font-mono text-sm"><option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select>
                <Input value={endpoint.path} onChange={(e) => updateEndpoint(index, 'path', e.target.value)} placeholder="/api/resource" className="font-mono" />
                {endpoints.length > 1 && <Button variant="outline" size="sm" onClick={() => removeEndpoint(index)}><Trash2 className="h-4 w-4" /></Button>}
              </div>
              <Input value={endpoint.description} onChange={(e) => updateEndpoint(index, 'description', e.target.value)} placeholder="Description..." />
              <Textarea value={endpoint.params} onChange={(e) => updateEndpoint(index, 'params', e.target.value)} placeholder="Parameters (one per line: name - type - description)" className="h-20 font-mono text-xs" />
            </CardContent></Card>
          ))}
        </ScrollArea>
        <Card><CardHeader><CardTitle>Preview</CardTitle></CardHeader><CardContent><ScrollArea className="h-[500px]"><pre className="text-sm whitespace-pre-wrap font-mono bg-muted p-4 rounded">{generateDocs()}</pre></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default ApiDocumentationGenerator;