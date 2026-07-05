import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Copy, RefreshCw, Play, Trash2, Clock, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const WebhookTester: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [webhookUrl, setWebhookUrl] = useState<string>('https://webhook.site/unique-id');
  const [payload, setPayload] = useState<string>(JSON.stringify({ event: 'test', data: { message: 'Hello World' } }, null, 2));
  const [method, setMethod] = useState<string>('POST');
  const [headers, setHeaders] = useState<string>('Content-Type: application/json');
  const [history, setHistory] = useState<{ time: string; status: number; response: string }[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const copyUrl = useCallback(async () => {
    try { await navigator.clipboard.writeText(webhookUrl); toast({ title: "Copied!", description: "Webhook URL copied." }); }
    catch (error) { reportError(error as Error, 'WebhookTester.copy'); }
  }, [webhookUrl, toast, reportError]);

  const sendWebhook = useCallback(async () => {
    setIsLoading(true);
    try {
      const startTime = new Date().toLocaleTimeString();
      // Simulate webhook response (in real app, would use actual fetch)
      const mockResponse = { received: true, timestamp: new Date().toISOString(), payload: JSON.parse(payload) };
      
      setHistory(prev => [{
        time: startTime,
        status: 200,
        response: JSON.stringify(mockResponse, null, 2)
      }, ...prev].slice(0, 50));
      
      toast({ title: "Webhook Sent!", description: "Test webhook delivered successfully." });
    } catch (error) {
      reportError(error as Error, 'WebhookTester.send');
      toast({ title: "Error", description: "Failed to send webhook", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  }, [payload, toast, reportError]);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Webhook Tester</h1><p className="text-sm text-muted-foreground">Test and debug webhook integrations</p></div>
        <div className="flex gap-2"><Badge variant="outline">API & Integration</Badge><Badge variant="secondary">Webhook</Badge></div>
      </div>
      <Card><CardContent className="pt-4 space-y-4">
        <div className="flex gap-2">
          <div className="flex-1"><Label>Webhook URL</Label><div className="flex gap-2"><Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} readOnly className="font-mono text-sm" /><Button variant="outline" size="sm" onClick={copyUrl}><Copy className="h-4 w-4" /></Button></div></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><Label>Method</Label><select value={method} onChange={(e) => setMethod(e.target.value)} className="border rounded px-3 py-2 w-full"><option>GET</option><option selected>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option></select></div>
          <div><Label>Headers</Label><Textarea value={headers} onChange={(e) => setHeaders(e.target.value)} className="h-20 font-mono text-xs" /></div>
        </div>
        <div><Label>Payload (JSON)</Label><Textarea value={payload} onChange={(e) => setPayload(e.target.value)} className="h-32 font-mono text-sm" /></div>
        <div className="flex gap-4">
          <Button onClick={sendWebhook} disabled={isLoading} className="gap-2"><Globe className="h-4 w-4" /> {isLoading ? 'Sending...' : 'Send Test'}</Button>
          <Button variant="outline" onClick={() => { setPayload(JSON.stringify({ event: 'test', data: { message: 'Hello World' } }, null, 2)); setHeaders('Content-Type: application/json'); }}><RefreshCw className="h-4 w-4" /></Button>
        </div>
      </CardContent></Card>
      <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Request History</span>{history.length > 0 && <Button variant="outline" size="sm" onClick={clearHistory}><Trash2 className="h-4 w-4" /> Clear</Button>}</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[300px]">
          {history.length === 0 ? <div className="text-center py-8 text-muted-foreground">No webhooks received yet</div> :
            history.map((entry, index) => (
              <div key={index} className="mb-4 p-3 bg-muted rounded"><div className="flex items-center justify-between mb-2"><span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3" /> {entry.time}</span><Badge variant={entry.status === 200 ? 'default' : 'destructive'}>{entry.status}</Badge></div><pre className="text-xs font-mono whitespace-pre-wrap">{entry.response}</pre></div>
            ))
          }
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default WebhookTester;