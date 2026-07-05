import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Activity, Send, XCircle, CheckCircle, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const WebSocketTester: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const wsRef = useRef<WebSocket | null>(null);
  const [url, setUrl] = useState<string>('wss://echo.websocket.org');
  const [message, setMessage] = useState<string>('');
  const [connected, setConnected] = useState<boolean>(false);
  const [messages, setMessages] = useState<Array<{ type: 'sent' | 'received' | 'system'; content: string; time: string }>>([]);
  const [subprotocol, setSubprotocol] = useState<string>('');

  const addMessage = useCallback((type: 'sent' | 'received' | 'system', content: string) => {
    setMessages(prev => [...prev, { type, content, time: new Date().toLocaleTimeString() }]);
  }, []);

  const connect = useCallback(() => {
    if (!url) return;
    try {
      wsRef.current = new WebSocket(url, subprotocol || undefined);
      
      wsRef.current.onopen = () => {
        setConnected(true);
        addMessage('system', 'Connected to WebSocket server');
        toast({ title: "Connected", description: "WebSocket connection established" });
      };
      
      wsRef.current.onmessage = (event) => {
        addMessage('received', typeof event.data === 'string' ? event.data : '[Binary data]');
      };
      
      wsRef.current.onclose = () => {
        setConnected(false);
        addMessage('system', 'Disconnected from WebSocket server');
      };
      
      wsRef.current.onerror = (error) => {
        addMessage('system', 'WebSocket error occurred');
        toast({ title: "Error", description: "WebSocket error", variant: "destructive" });
      };
    } catch (e) {
      reportError(e as Error, 'WebSocketTester.connect');
    }
  }, [url, subprotocol, addMessage, toast, reportError]);

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const send = useCallback(() => {
    if (!message || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(message);
    addMessage('sent', message);
    setMessage('');
  }, [message, addMessage]);

  const clearMessages = useCallback(() => setMessages([]), []);

  useEffect(() => {
    return () => { if (wsRef.current) wsRef.current.close(); };
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">WebSocket Tester</h1><p className="text-sm text-muted-foreground">Test WebSocket connections</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">WebSocket</Badge></div>
      </div>
      <Card>
        <CardHeader><CardTitle>Connection</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="wss://echo.websocket.org" className="flex-1" />
            <Input value={subprotocol} onChange={(e) => setSubprotocol(e.target.value)} placeholder="Sub-protocol (optional)" className="w-40" />
            {connected ? (
              <Button variant="destructive" onClick={disconnect} className="gap-2"><XCircle className="h-4 w-4" /> Disconnect</Button>
            ) : (
              <Button onClick={connect} className="gap-2"><Activity className="h-4 w-4" /> Connect</Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={connected ? 'default' : 'secondary'} className="flex items-center gap-1">
              {connected ? <CheckCircle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
              {connected ? 'Connected' : 'Disconnected'}
            </Badge>
            <span className="text-sm text-muted-foreground">ReadyState: {wsRef.current?.readyState ?? 'N/A'}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="flex items-center justify-between"><span>Messages</span>
          <Button variant="outline" size="sm" onClick={clearMessages} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        </CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
          <div className="p-4 space-y-2 font-mono text-sm">
            {messages.length > 0 ? messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.type === 'sent' ? 'text-blue-600' : msg.type === 'received' ? 'text-green-600' : 'text-gray-500'}`}>
                <span className="text-xs text-gray-400">[{msg.time}]</span>
                <span className="font-semibold">{msg.type === 'sent' ? '→' : msg.type === 'received' ? '←' : '•'}</span>
                <span className="flex-1 break-all">{msg.content}</span>
              </div>
            )) : <div className="text-muted-foreground text-center py-8">No messages yet. Connect and send a message.</div>}
          </div>
        </ScrollArea></CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Send Message</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Enter message to send..." className="min-h-[80px] font-mono text-sm" />
          <div className="flex justify-end"><Button onClick={send} disabled={!connected} className="gap-2"><Send className="h-4 w-4" /> Send</Button></div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WebSocketTester;