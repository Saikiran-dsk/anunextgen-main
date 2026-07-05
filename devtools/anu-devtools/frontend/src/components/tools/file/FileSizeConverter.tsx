import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, FileDigit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const FileSizeConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [value, setValue] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<string>('MB');
  const [results, setResults] = useState<Record<string, string>>({});

  const units: Record<string, number> = {
    'B': 1,
    'KB': 1024,
    'MB': 1024 * 1024,
    'GB': 1024 * 1024 * 1024,
    'TB': 1024 * 1024 * 1024 * 1024,
    'PB': 1024 * 1024 * 1024 * 1024 * 1024
  };

  const convert = useCallback(() => {
    const numValue = parseFloat(value);
    if (isNaN(numValue)) {
      toast({ title: "Error", description: "Invalid number", variant: "destructive" });
      return;
    }
    try {
      const bytes = numValue * units[fromUnit];
      setResults({
        'Bytes (B)': formatNumber(bytes),
        'Kilobytes (KB)': formatNumber(bytes / units['KB']),
        'Megabytes (MB)': formatNumber(bytes / units['MB']),
        'Gigabytes (GB)': formatNumber(bytes / units['GB']),
        'Terabytes (TB)': formatNumber(bytes / units['TB']),
        'Petabytes (PB)': formatNumber(bytes / units['PB'])
      });
    } catch (e) { reportError(e as Error, 'FileSizeConverter.convert'); }
  }, [value, fromUnit, toast, reportError]);

  const formatNumber = (num: number): string => {
    if (num < 0.0001 && num > 0) return num.toExponential(4);
    if (num === 0) return '0';
    return num >= 1 ? parseFloat(num.toFixed(6)).toString() : num.toExponential(4);
  };

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'FileSizeConverter.copy'); }
  }, [toast, reportError]);

  React.useEffect(() => { convert(); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">File Size Converter</h1><p className="text-sm text-muted-foreground">Convert between different file size units</p></div>
        <div className="flex gap-2"><Badge variant="outline">File & Data</Badge><Badge variant="secondary">Size</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex-1"><Label>Value</Label><Input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="1" /></div>
        <div><Label>From Unit</Label><select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="border rounded px-3 py-2"><option value="B">Bytes (B)</option><option value="KB">Kilobytes (KB)</option><option value="MB">Megabytes (MB)</option><option value="GB">Gigabytes (GB)</option><option value="TB">Terabytes (TB)</option><option value="PB">Petabytes (PB)</option></select></div>
        <Button onClick={convert} className="gap-2"><FileDigit className="h-4 w-4" /> Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setValue('1'); setFromUnit('MB'); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Reset</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(results).map(([unit, val]) => (
            <Card key={unit}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{unit}</span><Button variant="outline" size="sm" onClick={() => copyValue(val, unit)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{val}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileSizeConverter;