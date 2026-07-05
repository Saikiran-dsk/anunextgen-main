import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const SslCertificateViewer: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const [domain, setDomain] = useState<string>('');
  const [certInfo, setCertInfo] = useState<Record<string, string>>({});
  const [valid, setValid] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const checkCert = useCallback(async () => {
    if (!domain) return;
    setLoading(true);
    setCertInfo({});
    setValid(null);

    try {
      const response = await fetch(`https://${domain}`);
      if (response.ok) {
        setValid(true);
        setCertInfo({
          'Domain': domain,
          'Valid': 'Yes',
          'Protocol': response.url.split(':')[0] || 'HTTPS',
          'Status': `${response.status} ${response.statusText}`,
          'Server': response.headers.get('server') || 'Unknown',
          'Content-Type': response.headers.get('content-type') || 'Unknown',
          'Note': 'Certificate details require server-side inspection'
        });
      }
    } catch (e) {
      setValid(false);
      setCertInfo({
        'Domain': domain,
        'Valid': 'No',
        'Error': 'Failed to connect or invalid certificate'
      });
    } finally {
      setLoading(false);
    }
  }, [domain]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">SSL Certificate Viewer</h1><p className="text-sm text-muted-foreground">Check SSL certificate validity</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">SSL</Badge></div>
      </div>
      <div className="flex gap-2">
        <Input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="Enter domain (e.g., example.com)" className="flex-1" />
        <Button onClick={checkCert} disabled={loading} className="gap-2"><Lock className="h-4 w-4" /> {loading ? 'Checking...' : 'Check SSL'}</Button>
      </div>
      {valid !== null && (
        <div className={`flex items-center gap-2 p-3 rounded-lg ${valid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          {valid ? <CheckCircle className="h-5 w-5 text-green-600" /> : <AlertTriangle className="h-5 w-5 text-red-600" />}
          <span className={`font-semibold ${valid ? 'text-green-700' : 'text-red-700'}`}>{valid ? 'Valid SSL Certificate' : 'Invalid or No SSL Certificate'}</span>
        </div>
      )}
      <Card>
        <CardHeader><CardTitle>Certificate Information</CardTitle></CardHeader>
        <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
          {Object.keys(certInfo).length > 0 ? (
            <div className="p-4 space-y-2">
              {Object.entries(certInfo).map(([key, value]) => (
                <div key={key} className="flex justify-between p-2 bg-muted rounded">
                  <span className="font-semibold">{key}</span>
                  <span className="font-mono text-sm">{value}</span>
                </div>
              ))}
            </div>
          ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">Enter a domain to check SSL</div>}
        </ScrollArea></CardContent>
      </Card>
    </div>
  );
};

export default SslCertificateViewer;