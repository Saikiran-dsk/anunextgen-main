import React, { useState, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UnixTimestampConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [mode, setMode] = useState<'toUnix' | 'fromUnix'>('fromUnix');
  const [results, setResults] = useState<Record<string, string>>({});

  const convert = useCallback(() => {
    if (!input) return;
    try {
      if (mode === 'fromUnix') {
        const timestamp = parseInt(input);
        if (isNaN(timestamp)) { toast({ title: "Error", description: "Invalid timestamp", variant: "destructive" }); return; }
        const date = new Date(timestamp * 1000);
        setResults({
          'Local': date.toLocaleString(),
          'UTC': date.toUTCString(),
          'ISO 8601': date.toISOString(),
          'Date Only': date.toLocaleDateString(),
          'Time Only': date.toLocaleTimeString(),
          'Relative': getRelativeTime(date)
        });
      } else {
        const date = new Date(input);
        if (isNaN(date.getTime())) { toast({ title: "Error", description: "Invalid date", variant: "destructive" }); return; }
        setResults({
          'Unix (seconds)': Math.floor(date.getTime() / 1000).toString(),
          'Unix (milliseconds)': date.getTime().toString(),
          'ISO 8601': date.toISOString()
        });
      }
    } catch (e) { reportError(e as Error, 'UnixTimestampConverter.convert'); }
  }, [input, mode, toast, reportError]);

  const getRelativeTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const seconds = Math.floor(Math.abs(diff) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const isPast = diff > 0;
    if (seconds < 60) return `${seconds} seconds ${isPast ? 'ago' : 'from now'}`;
    if (minutes < 60) return `${minutes} minutes ${isPast ? 'ago' : 'from now'}`;
    if (hours < 24) return `${hours} hours ${isPast ? 'ago' : 'from now'}`;
    return `${days} days ${isPast ? 'ago' : 'from now'}`;
  };

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'UnixTimestampConverter.copy'); }
  }, [toast, reportError]);

  useEffect(() => {
    if (input) convert();
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Unix Timestamp Converter</h1><p className="text-sm text-muted-foreground">Convert between Unix timestamps and human-readable dates</p></div>
        <div className="flex gap-2"><Badge variant="outline">Date & Time</Badge><Badge variant="secondary">Timestamp</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex gap-2"><Button variant={mode === 'fromUnix' ? 'default' : 'outline'} onClick={() => setMode('fromUnix')}>Timestamp → Date</Button>
          <Button variant={mode === 'toUnix' ? 'default' : 'outline'} onClick={() => setMode('toUnix')}>Date → Timestamp</Button></div>
        <div className="flex-1"><Label>{mode === 'fromUnix' ? 'Unix Timestamp' : 'Date/Time'}</Label><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'fromUnix' ? '1672531200' : '2024-01-01 12:00:00'} /></div>
        <Button onClick={convert} disabled={!input} className="gap-2"><Clock className="h-4 w-4" /> Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResults({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Object.entries(results).map(([format, value]) => (
            <Card key={format}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{format}</span><Button variant="outline" size="sm" onClick={() => copyValue(value, format)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm">{value}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default UnixTimestampConverter;