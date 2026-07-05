import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { RefreshCw, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const IpAddressInfo: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [ip, setIp] = useState<string>('');
  const [info, setInfo] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);

  const fetchIpInfo = useCallback(async (ipAddress?: string) => {
    setLoading(true);
    try {
      const url = ipAddress ? `https://ipapi.co/${ipAddress}/json/` : 'https://ipapi.co/json/';
      const response = await fetch(url);
      const data = await response.json();
      setInfo({
        'IP Address': data.ip || '-',
        'City': data.city || '-',
        'Region': data.region || '-',
        'Country': data.country_name || '-',
        'Latitude': data.latitude?.toString() || '-',
        'Longitude': data.longitude?.toString() || '-',
        'Timezone': data.timezone || '-',
        'ISP': data.org || '-',
        'Postal Code': data.postal || '-',
        'Currency': data.currency || '-'
      });
      if (!ipAddress) setIp(data.ip || '');
    } catch (e) {
      toast({ title: "Error", description: "Failed to fetch IP info", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  React.useEffect(() => { fetchIpInfo(); }, [fetchIpInfo]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">IP Address Info</h1><p className="text-sm text-muted-foreground">Get detailed information about IP addresses</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">IP</Badge></div>
      </div>
      <div className="flex gap-2">
        <Input value={ip} onChange={(e) => setIp(e.target.value)} placeholder="Enter IP address (leave empty for your IP)" className="flex-1" />
        <Button onClick={() => fetchIpInfo(ip || undefined)} disabled={loading} className="gap-2"><RefreshCw className="h-4 w-4" /> {loading ? 'Loading...' : 'Lookup'}</Button>
      </div>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> IP Information {info['IP Address'] && <Badge variant="outline" className="ml-auto">{info['IP Address']}</Badge>}</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[400px] w-full rounded-md border">
          {Object.keys(info).length > 0 ? (
            <div className="grid grid-cols-2 gap-4 p-4">
              {Object.entries(info).map(([key, value]) => (
                <div key={key} className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">{key}</div><div className="font-semibold">{value}</div></div>
              ))}
            </div>
          ) : <div className="h-[400px] flex items-center justify-center text-muted-foreground">Loading IP information...</div>}
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default IpAddressInfo;