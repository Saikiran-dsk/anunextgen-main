import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, FileDigit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const DataSizeFormatter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [bytes, setBytes] = useState<string>('');
  const [results, setResults] = useState<Record<string, string>>({});

  const formatSize = (b: number, decimals: number = 2): Record<string, string> => {
    if (b === 0) return { 'Bytes': '0 B', 'KB': '0 KB', 'MB': '0 MB', 'GB': '0 GB', 'TB': '0 TB' };
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(b) / Math.log(k));
    const formatted = parseFloat((b / Math.pow(k, i)).toFixed(decimals));
    return {
      'Bytes': `${b.toLocaleString()} B`,
      'KB': `${(b / k).toFixed(decimals)} KB`,
      'MB': `${(b / Math.pow(k, 2)).toFixed(decimals)} MB`,
      'GB': `${(b / Math.pow(k, 3)).toFixed(decimals)} GB`,
      'TB': `${(b / Math.pow(k, 4)).toFixed(decimals)} TB`,
      'Human Readable': `${formatted} ${sizes[i]}`
    };
  };

  const format = useCallback(() => {
    const numBytes = parseInt(bytes);
    if (isNaN(numBytes) || numBytes < 0) {
      toast({ title: "Error", description: "Enter a valid number of bytes", variant: "destructive" });
      return;
    }
    try {
      setResults(formatSize(numBytes));
    } catch (e) { reportError(e as Error, 'DataSizeFormatter.format'); }
  }, [bytes, toast, reportError]);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'DataSizeFormatter.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Data Size Formatter</h1><p className="text-sm text-muted-foreground">Format byte values into human-readable sizes</p></div>
        <div className="flex gap-2"><Badge variant="outline">File & Data</Badge><Badge variant="secondary">Format</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Bytes</Label><Input type="number" value={bytes} onChange={(e) => setBytes(e.target.value)} placeholder="1048576" /></div>
        <Button onClick={format} disabled={!bytes} className="gap-2"><FileDigit className="h-4 w-4" /> Format</Button>
        <Button variant="outline" size="sm" onClick={() => { setBytes(''); setResults({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(results).map(([label, value]) => (
            <Card key={label}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{label}</span><Button variant="outline" size="sm" onClick={() => copyValue(value, label)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-lg">{value}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DataSizeFormatter;