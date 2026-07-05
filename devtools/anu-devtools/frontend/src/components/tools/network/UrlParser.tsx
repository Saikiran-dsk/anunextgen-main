import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UrlParser: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [url, setUrl] = useState<string>('');
  const [parsed, setParsed] = useState<Record<string, string>>({});
  const [queryParams, setQueryParams] = useState<Array<{ key: string; value: string }>>([]);

  const parseUrl = useCallback(() => {
    if (!url) { setParsed({}); setQueryParams([]); return; }
    try {
      const urlObj = new URL(url);
      setParsed({
        'Protocol': urlObj.protocol,
        'Hostname': urlObj.hostname,
        'Port': urlObj.port || 'Default (80/443)',
        'Pathname': urlObj.pathname,
        'Hash': urlObj.hash || '-',
        'Origin': urlObj.origin
      });
      
      const params: Array<{ key: string; value: string }> = [];
      urlObj.searchParams.forEach((value, key) => {
        params.push({ key, value });
      });
      setQueryParams(params);
    } catch (e) {
      setParsed({ Error: 'Invalid URL format' });
      setQueryParams([]);
    }
  }, [url]);

  const copyValue = useCallback(async (value: string) => {
    try { await navigator.clipboard.writeText(value); toast({ title: "Copied!", description: "Value copied." }); }
    catch (error) { reportError(error as Error, 'UrlParser.copy'); }
  }, [toast, reportError]);

  React.useEffect(() => {
    const id = setTimeout(() => { if (url) parseUrl(); }, 500);
    return () => clearTimeout(id);
  }, [url, parseUrl]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">URL Parser</h1><p className="text-sm text-muted-foreground">Parse and analyze URLs</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">URL</Badge></div>
      </div>
      <div className="flex gap-2">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Paste a URL to parse..." className="flex-1" />
        <Button variant="outline" size="sm" onClick={() => { setUrl(''); setParsed({}); setQueryParams([]); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>URL Components</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            {Object.keys(parsed).length > 0 ? (
              <div className="p-4 space-y-2">
                {Object.entries(parsed).map(([key, value]) => (
                  <div key={key} className="flex items-center justify-between p-2 bg-muted rounded">
                    <div><div className="text-xs text-muted-foreground">{key}</div><div className="font-mono text-sm">{value}</div></div>
                    <Button variant="outline" size="sm" onClick={() => copyValue(value)}><Copy className="h-3 w-3" /></Button>
                  </div>
                ))}
              </div>
            ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">Enter a URL to parse</div>}
          </ScrollArea></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Query Parameters {queryParams.length > 0 && <Badge variant="outline" className="ml-2">{queryParams.length}</Badge>}</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            {queryParams.length > 0 ? (
              <div className="p-4 space-y-2">
                {queryParams.map((param, i) => (
                  <div key={i} className="flex items-center justify-between p-2 bg-muted rounded">
                    <div><div className="text-xs text-muted-foreground">Key</div><div className="font-mono text-sm">{param.key}</div></div>
                    <div className="text-right"><div className="text-xs text-muted-foreground">Value</div><div className="font-mono text-sm">{param.value}</div></div>
                    <Button variant="outline" size="sm" onClick={() => copyValue(`${param.key}=${param.value}`)}><Copy className="h-3 w-3" /></Button>
                  </div>
                ))}
              </div>
            ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">No query parameters found</div>}
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UrlParser;