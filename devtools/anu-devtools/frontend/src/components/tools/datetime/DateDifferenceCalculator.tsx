import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CalendarDays } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const DateDifferenceCalculator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [results, setResults] = useState<Record<string, string | number>>({});

  const calculate = useCallback(() => {
    if (!startDate || !endDate) return;
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        toast({ title: "Error", description: "Invalid dates", variant: "destructive" });
        return;
      }
      const diffMs = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const diffWeeks = Math.floor(diffDays / 7);
      const diffMonths = Math.abs((end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth());
      const diffYears = Math.floor(diffMonths / 12);
      const remainingMonths = diffMonths % 12;
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      
      setResults({
        'Days': diffDays,
        'Weeks': `${diffWeeks} weeks ${diffDays % 7} days`,
        'Months': diffMonths > 0 ? `${diffMonths} months (${diffYears} years ${remainingMonths} months)` : `${diffDays} days`,
        'Hours': diffHours.toLocaleString(),
        'Minutes': diffMinutes.toLocaleString(),
        'Business Days': calculateBusinessDays(start, end),
        'Weekends': Math.floor(diffDays / 7) * 2
      });
    } catch (e) { reportError(e as Error, 'DateDifferenceCalculator.calculate'); }
  }, [startDate, endDate, toast, reportError]);

  const calculateBusinessDays = (start: Date, end: Date) => {
    let count = 0;
    const current = new Date(Math.min(start, end));
    const target = new Date(Math.max(start, end));
    while (current < target) {
      const day = current.getDay();
      if (day !== 0 && day !== 6) count++;
      current.setDate(current.getDate() + 1);
    }
    return count;
  };

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'DateDifferenceCalculator.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Date Difference Calculator</h1><p className="text-sm text-muted-foreground">Calculate the difference between two dates</p></div>
        <div className="flex gap-2"><Badge variant="outline">Date & Time</Badge><Badge variant="secondary">Difference</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Start Date</Label><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></div>
        <div><Label>End Date</Label><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></div>
        <Button onClick={calculate} disabled={!startDate || !endDate} className="gap-2"><CalendarDays className="h-4 w-4" /> Calculate</Button>
        <Button variant="outline" size="sm" onClick={() => { setStartDate(''); setEndDate(''); setResults({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(results).map(([label, value]) => (
            <Card key={label}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{label}</span><Button variant="outline" size="sm" onClick={() => copyValue(value.toString(), label)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-semibold">{value}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DateDifferenceCalculator;