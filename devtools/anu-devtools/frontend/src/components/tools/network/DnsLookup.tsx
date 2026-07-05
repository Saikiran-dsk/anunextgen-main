import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Globe, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const DnsLookup: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const [domain, setDomain] = useState<string>('');
  const [records, setRecords] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState<boolean>(false);

  const lookup = useCallback(async () => {
    if (!domain) return;
    setLoading(true);
    setRecords({});
    
    try {
      const response = await fetch(`https://dns.google/resolve?name=${domain}&type=A`);
      const data = await response.json();
      if (data.Answer) {
        setRecords({
          'A Records': data.Answer.filter((r: any) => r.type === 1).map((r: any) => r.data),
          'AAAA Records': data.Answer.filter((r: any) => r.type === 28).map((r: any) => r.data),
          'CNAME Records': data.Answer.filter((r: any) => r.type === 5).map((r: any) => r.data),
          'MX Records': data.Answer.filter((r: any) => r.type === 15).map((r: any) => r.data),
          'NS Records': data.Answer.filter((r: any) => r.type === 2).map((r: any) => r.data),
          'TXT Records': data.Answer.filter((r: any) => r.type === 16).map((r: any) => r.data),
          'SOA Records': data.Answer.filter((r: any) => r.type === 6).map((r: any) => r.data)
        });
      }
    } catch (e) {
      toast({ title: "Error", description: "Failed to lookup DNS records", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [domain, toast]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">DNS Lookup</h1><p className="text-sm text-muted-foreground">Query DNS records for a domain</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">DNS</Badge></div>
      </div>
      <div className="flex gap-2">
        <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="Enter domain (e.g., example.com)" className="flex-1" />
        <Button onClick={lookup} disabled={loading} className="gap-2"><Globe className="h-4 w-4" /> {loading ? 'Looking up...' : 'Lookup'}</Button>
      </div>
      <Card>
        <CardHeader><CardTitle>DNS Records</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[400px] w-full rounded-md border">
          {Object.keys(records).length > 0 ? (
            <div className="p-4 space-y-4">
              {Object.entries(records).map(([type, values]) => values.length > 0 && (
                <div key={type} className="p-3 bg-muted rounded">
                  <div className="font-semibold mb-2">{type}</div>
                  <div className="space-y-1">{values.map((v, i) => <div key={i} className="font-mono text-sm">{v}</div>)}</div>
                </div>
              ))}
            </div>
          ) : <div className="h-[400px] flex items-center justify-center text-muted-foreground">Enter a domain to lookup DNS records</div>}
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default DnsLookup;