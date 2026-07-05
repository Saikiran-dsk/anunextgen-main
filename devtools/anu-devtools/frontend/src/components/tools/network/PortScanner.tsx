import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Activity, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const PortScanner: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const [host, setHost] = useState<string>('');
  const [startPort, setStartPort] = useState<number>(1);
  const [endPort, setEndPort] = useState<number>(1024);
  const [results, setResults] = useState<Array<{ port: number; status: 'open' | 'closed' | 'filtered'; service?: string }>>([]);
  const [scanning, setScanning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  const commonServices: Record<number, string> = {
    21: 'FTP', 22: 'SSH', 23: 'Telnet', 25: 'SMTP', 53: 'DNS', 80: 'HTTP',
    110: 'POP3', 143: 'IMAP', 443: 'HTTPS', 993: 'IMAPS', 995: 'POP3S',
    3306: 'MySQL', 3389: 'RDP', 5432: 'PostgreSQL', 8080: 'HTTP-Alt', 8443: 'HTTPS-Alt'
  };

  const scanPort = useCallback((hostname: string, port: number): Promise<boolean> => {
    return new Promise((resolve) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => { controller.abort(); resolve(false); }, 2000);
      fetch(`https://${hostname}:${port}`, { method: 'HEAD', mode: 'no-cors', signal: controller.signal })
        .then(() => { clearTimeout(timeout); resolve(true); })
        .catch(() => { clearTimeout(timeout); resolve(false); });
    });
  }, []);

  const runScan = useCallback(async () => {
    if (!host) return;
    setScanning(true);
    setResults([]);
    setProgress(0);

    const totalPorts = endPort - startPort + 1;
    const scanned: Array<{ port: number; status: 'open' | 'closed' | 'filtered'; service?: string }> = [];

    for (let port = startPort; port <= endPort; port++) {
      const isOpen = await scanPort(host, port);
      scanned.push({
        port,
        status: isOpen ? 'open' : 'closed',
        service: commonServices[port]
      });
      setProgress(Math.round(((port - startPort + 1) / totalPorts) * 100));
      setResults([...scanned]);
    }

    setScanning(false);
    toast({ title: "Scan Complete", description: `Scanned ${totalPorts} ports` });
  }, [host, startPort, endPort, scanPort, toast]);

  const openPorts = results.filter(r => r.status === 'open').length;

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Port Scanner</h1><p className="text-sm text-muted-foreground">Scan for open ports on a host</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">Ports</Badge></div>
      </div>
      <div className="flex gap-2 items-end flex-wrap">
        <div className="flex-1 min-w-[200px]"><Label>Host</Label><Input value={host} onChange={(e) => setHost(e.target.value)} placeholder="example.com" /></div>
        <div><Label>Start Port</Label><Input type="number" value={startPort} onChange={(e) => setStartPort(parseInt(e.target.value))} className="w-24" /></div>
        <div><Label>End Port</Label><Input type="number" value={endPort} onChange={(e) => setEndPort(parseInt(e.target.value))} className="w-24" /></div>
        <Button onClick={runScan} disabled={scanning} className="gap-2"><Activity className="h-4 w-4" /> {scanning ? 'Scanning...' : 'Scan'}</Button>
      </div>
      {scanning && <div className="w-full bg-gray-200 rounded-full h-2"><div className="bg-blue-500 h-2 rounded-full transition-all" style={{ width: `${progress}%` }}></div></div>}
      <div className="grid grid-cols-3 gap-4">
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold">{results.length}</div><div className="text-sm text-muted-foreground">Scanned</div></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-green-600">{openPorts}</div><div className="text-sm text-muted-foreground">Open</div></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><div className="text-2xl font-bold text-red-600">{results.length - openPorts}</div><div className="text-sm text-muted-foreground">Closed</div></CardContent></Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Scan Results {openPorts > 0 && <Badge variant="outline" className="ml-2">{openPorts} open</Badge>}</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
          {results.length > 0 ? (
            <table className="w-full text-sm">
              <thead><tr className="bg-muted"><th className="p-2 text-left">Port</th><th className="p-2 text-left">Status</th><th className="p-2 text-left">Service</th></tr></thead>
              <tbody>
                {results.filter(r => r.status === 'open').concat(results.filter(r => r.status !== 'open')).slice(0, 100).map((r) => (
                  <tr key={r.port} className="border-b"><td className="p-2 font-mono">{r.port}</td>
                    <td className="p-2">{r.status === 'open' ? <span className="flex items-center gap-1 text-green-600"><CheckCircle className="h-3 w-3" /> Open</span> : <span className="flex items-center gap-1 text-gray-500"><XCircle className="h-3 w-3" /> Closed</span>}</td>
                    <td className="p-2">{r.service || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">Enter a host and click Scan</div>}
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default PortScanner;