import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Link } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UrlParser: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [url, setUrl] = useState<string>('');
  const [parsed, setParsed] = useState<Record<string, string>>({});

  const parse = useCallback(() => {
    if (!url) return;
    try {
      const urlObj = new URL(url);
      const params: Record<string, string> = {};
      urlObj.searchParams.forEach((value, key) => { params[key] = value; });
      
      setParsed({
        'Protocol': urlObj.protocol,
        'Hostname': urlObj.hostname,
        'Port': urlObj.port || '(default)',
        'Pathname': urlObj.pathname,
        'Search': urlObj.search || '(none)',
        'Hash': urlObj.hash || '(none)',
        'Origin': urlObj.origin,
        'Parameters': Object.keys(params).length > 0 ? JSON.stringify(params, null, 2) : '(none)'
      });
    } catch (e) {
      toast({ title: "Error", description: "Invalid URL format", variant: "destructive" });
      reportError(e as Error, 'UrlParser.parse');
    }
  }, [url, toast, reportError]);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'UrlParser.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">URL Parser</h1><p className="text-sm text-muted-foreground">Parse and analyze URL components</p></div>
        <div className="flex gap-2"><Badge variant="outline">URL & Web</Badge><Badge variant="secondary">Parse</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>URL</Label><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://example.com:8080/path?key=value#section" /></div>
        <Button onClick={parse} disabled={!url} className="gap-2"><Link className="h-4 w-4" /> Parse</Button>
        <Button variant="outline" size="sm" onClick={() => { setUrl(''); setParsed({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(parsed).length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(parsed).map(([key, value]) => (
            <Card key={key}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{key}</span><Button variant="outline" size="sm" onClick={() => copyValue(value, key)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{value}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default UrlParser;