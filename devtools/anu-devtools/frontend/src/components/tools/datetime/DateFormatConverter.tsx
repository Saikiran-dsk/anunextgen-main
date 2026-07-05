import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const DateFormatConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [inputFormat, setInputFormat] = useState<string>('YYYY-MM-DD');
  const [outputFormat, setOutputFormat] = useState<string>('DD/MM/YYYY');
  const [result, setResult] = useState<string>('');

  const formatDate = useCallback((date: Date, format: string) => {
    const replacements: Record<string, string> = {
      'YYYY': date.getFullYear().toString(),
      'YY': date.getFullYear().toString().slice(-2),
      'MM': (date.getMonth() + 1).toString().padStart(2, '0'),
      'DD': date.getDate().toString().padStart(2, '0'),
      'HH': date.getHours().toString().padStart(2, '0'),
      'mm': date.getMinutes().toString().padStart(2, '0'),
      'ss': date.getSeconds().toString().padStart(2, '0'),
      'MMMM': date.toLocaleString('default', { month: 'long' }),
      'MMM': date.toLocaleString('default', { month: 'short' }),
      'dddd': date.toLocaleString('default', { weekday: 'long' }),
      'ddd': date.toLocaleString('default', { weekday: 'short' })
    };
    return format.replace(/YYYY|YY|MM|DD|HH|mm|ss|MMMM|MMM|dddd|ddd/g, match => replacements[match] || match);
  }, []);

  const convert = useCallback(() => {
    if (!input) return;
    try {
      let date: Date;
      // Simple parsing for common formats
      if (inputFormat === 'YYYY-MM-DD') {
        date = new Date(input + 'T00:00:00');
      } else if (inputFormat === 'DD/MM/YYYY') {
        const [d, m, y] = input.split('/');
        date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      } else if (inputFormat === 'MM/DD/YYYY') {
        const [m, d, y] = input.split('/');
        date = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      } else {
        date = new Date(input);
      }
      if (isNaN(date.getTime())) { toast({ title: "Error", description: "Invalid date", variant: "destructive" }); return; }
      setResult(formatDate(date, outputFormat));
    } catch (e) { reportError(e as Error, 'DateFormatConverter.convert'); }
  }, [input, inputFormat, outputFormat, formatDate, toast, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Date copied." }); }
    catch (error) { reportError(error as Error, 'DateFormatConverter.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Date Format Converter</h1><p className="text-sm text-muted-foreground">Convert dates between different formats</p></div>
        <div className="flex gap-2"><Badge variant="outline">Date & Time</Badge><Badge variant="secondary">Format</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Input Format</Label><select value={inputFormat} onChange={(e) => setInputFormat(e.target.value)} className="border rounded px-3 py-2"><option value="YYYY-MM-DD">YYYY-MM-DD</option><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option></select></div>
        <div className="flex-1"><Label>Date Input</Label><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="2024-01-15" /></div>
        <div><Label>Output Format</Label><select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="border rounded px-3 py-2"><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option><option value="YYYY-MM-DD">YYYY-MM-DD</option><option value="DD MMM YYYY">DD MMM YYYY</option><option value="MMMM DD, YYYY">MMMM DD, YYYY</option><option value="YYYY-MM-DD HH:mm">YYYY-MM-DD HH:mm</option></select></div>
        <Button onClick={convert} disabled={!input} className="gap-2"><Calendar className="h-4 w-4" /> Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Converted Date</span><Button variant="outline" size="sm" onClick={copyValue} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-2xl text-center">{result}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default DateFormatConverter;