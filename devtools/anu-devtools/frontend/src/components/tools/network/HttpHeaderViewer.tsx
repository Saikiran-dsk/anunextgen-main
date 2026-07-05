import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Send } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const HttpHeaderViewer: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [url, setUrl] = useState<string>('');
  const [method, setMethod] = useState<string>('GET');
  const [customHeaders, setCustomHeaders] = useState<string>('');
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchHeaders = useCallback(async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    setResponseHeaders({});
    setStatus(null);

    try {
      const headers: Record<string, string> = {};
      if (customHeaders) {
        customHeaders.split('\n').forEach(line => {
          const [key, ...value] = line.split(':');
          if (key && value.length) headers[key.trim()] = value.join(':').trim();
        });
      }

      const response = await fetch(url, { method, headers, mode: 'cors' });
      setStatus(response.status);
      
      const responseHeadersObj: Record<string, string> = {};
      response.headers.forEach((value, key) => {
        responseHeadersObj[key] = value;
      });
      setResponseHeaders(responseHeadersObj);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch headers');
    } finally {
      setLoading(false);
    }
  }, [url, method, customHeaders]);

  const copyHeaders = useCallback(async () => {
    if (Object.keys(responseHeaders).length === 0) return;
    const text = Object.entries(responseHeaders).map(([k, v]) => `${k}: ${v}`).join('\n');
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Headers copied." }); }
    catch (error) { reportError(error as Error, 'HttpHeaderViewer.copy'); }
  }, [responseHeaders, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">HTTP Header Viewer</h1><p className="text-sm text-muted-foreground">View HTTP request and response headers</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">HTTP</Badge></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Request Settings</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <select value={method} onChange={(e) => setMethod(e.target.value)} className="border rounded px-3 py-2"><option value="GET">GET</option><option value="POST">POST</option><option value="HEAD">HEAD</option><option value="PUT">PUT</option><option value="DELETE">DELETE</option></select>
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter URL (e.g., https://api.example.com)" className="flex-1" />
            <Button onClick={fetchHeaders} disabled={loading} className="gap-2"><Send className="h-4 w-4" /> {loading ? 'Loading...' : 'Fetch'}</Button>
          </div>
          <div><Label>Custom Headers (one per line, format: Key: Value)</Label><Textarea value={customHeaders} onChange={(e) => setCustomHeaders(e.target.value)} placeholder="Content-Type: application/json&#10;Authorization: Bearer token" className="h-20 font-mono text-sm" /></div>
        </CardContent>
      </Card>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Response Headers {status && <Badge variant="outline" className="ml-2">{status}</Badge>}</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            {Object.keys(responseHeaders).length > 0 ? (
              <div className="p-4">
                {Object.entries(responseHeaders).map(([key, value]) => (
                  <div key={key} className="py-1 border-b last:border-0 text-sm">
                    <span className="font-semibold">{key}:</span> <span className="font-mono text-xs">{value}</span>
                  </div>
                ))}
              </div>
            ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">{error ? <span className="text-red-500">{error}</span> : 'Enter a URL to view headers'}</div>}
          </ScrollArea></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Info</span><Button variant="outline" size="sm" onClick={copyHeaders} disabled={Object.keys(responseHeaders).length === 0} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Total Headers</div><div className="text-lg font-semibold">{Object.keys(responseHeaders).length}</div></div>
            <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Content-Type</div><div className="text-sm">{responseHeaders['content-type'] || '-'}</div></div>
            <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Server</div><div className="text-sm">{responseHeaders['server'] || '-'}</div></div>
            <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Cache-Control</div><div className="text-sm">{responseHeaders['cache-control'] || '-'}</div></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HttpHeaderViewer;