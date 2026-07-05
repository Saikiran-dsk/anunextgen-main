import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Activity, Download, Upload, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const NetworkSpeedTest: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const [downloadSpeed, setDownloadSpeed] = useState<number | null>(null);
  const [uploadSpeed, setUploadSpeed] = useState<number | null>(null);
  const [testing, setTesting] = useState<boolean>(false);
  const [phase, setPhase] = useState<string>('');

  const runSpeedTest = useCallback(async () => {
    setTesting(true);
    setDownloadSpeed(null);
    setUploadSpeed(null);

    try {
      // Download test
      setPhase('Testing download speed...');
      const startTime = performance.now();
      const testSize = 5 * 1024 * 1024; // 5MB
      const response = await fetch(`https://httpbin.org/bytes/${testSize}?t=${Date.now()}`, { cache: 'no-cache' });
      await response.blob();
      const endTime = performance.now();
      const duration = (endTime - startTime) / 1000;
      const speedMbps = ((testSize * 8) / (duration * 1000000)).toFixed(2);
      setDownloadSpeed(parseFloat(speedMbps));

      // Upload test
      setPhase('Testing upload speed...');
      const uploadData = new Uint8Array(testSize);
      const uploadStart = performance.now();
      await fetch('https://httpbin.org/post', { method: 'POST', body: uploadData, mode: 'no-cors', cache: 'no-cache' });
      const uploadEnd = performance.now();
      const uploadDuration = (uploadEnd - uploadStart) / 1000;
      const uploadSpeedMbps = ((testSize * 8) / (uploadDuration * 1000000)).toFixed(2);
      setUploadSpeed(parseFloat(uploadSpeedMbps));

      setPhase('Complete!');
    } catch (e) {
      toast({ title: "Error", description: "Speed test failed", variant: "destructive" });
    } finally {
      setTesting(false);
      setPhase('');
    }
  }, [toast]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Network Speed Test</h1><p className="text-sm text-muted-foreground">Test your internet connection speed</p></div>
        <div className="flex gap-2"><Badge variant="outline">Network Tools</Badge><Badge variant="secondary">Speed</Badge></div>
      </div>
      <div className="flex justify-center">
        <Button onClick={runSpeedTest} disabled={testing} size="lg" className="gap-2"><Activity className="h-5 w-5" /> {testing ? 'Testing...' : 'Start Speed Test'}</Button>
      </div>
      {testing && <div className="text-center text-muted-foreground">{phase}</div>}
      <div className="grid grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Download className="h-5 w-5" /> Download Speed</CardTitle></CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-blue-600">{downloadSpeed !== null ? `${downloadSpeed} Mbps` : '--'}</div>
            <div className="text-sm text-muted-foreground mt-2">Download bandwidth</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Upload className="h-5 w-5" /> Upload Speed</CardTitle></CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-green-600">{uploadSpeed !== null ? `${uploadSpeed} Mbps` : '--'}</div>
            <div className="text-sm text-muted-foreground mt-2">Upload bandwidth</div>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Information</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Note</div><div className="text-sm">Speed tests are approximate and may vary based on server location and network conditions.</div></div>
          <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">Good Speeds</div><div className="text-sm">Download: >25 Mbps | Upload: >3 Mbps (for HD streaming)</div></div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NetworkSpeedTest;