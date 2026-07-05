import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const TimezoneConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [dateTime, setDateTime] = useState<string>('');
  const [fromTz, setFromTz] = useState<string>('UTC');
  const [toTz, setToTz] = useState<string>('America/New_York');
  const [result, setResult] = useState<string>('');

  const timezones = [
    { value: 'UTC', label: 'UTC' },
    { value: 'America/New_York', label: 'Eastern (EST/EDT)' },
    { value: 'America/Chicago', label: 'Central (CST/CDT)' },
    { value: 'America/Denver', label: 'Mountain (MST/MDT)' },
    { value: 'America/Los_Angeles', label: 'Pacific (PST/PDT)' },
    { value: 'Europe/London', label: 'London (GMT/BST)' },
    { value: 'Europe/Paris', label: 'Paris (CET/CEST)' },
    { value: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
    { value: 'Asia/Kolkata', label: 'India (IST)' },
    { value: 'Asia/Tokyo', label: 'Tokyo (JST)' },
    { value: 'Asia/Shanghai', label: 'China (CST)' },
    { value: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' }
  ];

  const convert = useCallback(() => {
    if (!dateTime) return;
    try {
      const date = new Date(dateTime);
      if (isNaN(date.getTime())) { toast({ title: "Error", description: "Invalid date/time", variant: "destructive" }); return; }
      
      // Convert from source timezone to UTC first
      const utcDate = new Date(date.toLocaleString('en-US', { timeZone: fromTz }));
      
      // Then convert from UTC to target timezone
      const options: Intl.DateTimeFormatOptions = {
        timeZone: toTz,
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      };
      setResult(utcDate.toLocaleString('en-US', options));
    } catch (e) { reportError(e as Error, 'TimezoneConverter.convert'); }
  }, [dateTime, fromTz, toTz, toast, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Converted time copied." }); }
    catch (error) { reportError(error as Error, 'TimezoneConverter.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Timezone Converter</h1><p className="text-sm text-muted-foreground">Convert time between different timezones</p></div>
        <div className="flex gap-2"><Badge variant="outline">Date & Time</Badge><Badge variant="secondary">Timezone</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex-1"><Label>Date/Time</Label><Input type="datetime-local" value={dateTime} onChange={(e) => setDateTime(e.target.value)} /></div>
        <div><Label>From</Label><select value={fromTz} onChange={(e) => setFromTz(e.target.value)} className="border rounded px-3 py-2 max-w-[200px]">{timezones.map(tz => <option key={tz.value} value={tz.value}>{tz.label}</option>)}</select></div>
        <Globe className="h-4 w-4 mb-2" />
        <div><Label>To</Label><select value={toTz} onChange={(e) => setToTz(e.target.value)} className="border rounded px-3 py-2 max-w-[200px]">{timezones.map(tz => <option key={tz.value} value={tz.value}>{tz.label}</option>)}</select></div>
        <Button onClick={convert} disabled={!dateTime} className="gap-2">Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setDateTime(''); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Converted Time</span><Button variant="outline" size="sm" onClick={copyValue} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-lg">{result}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default TimezoneConverter;