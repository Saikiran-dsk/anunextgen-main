import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, ArrowLeftRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const UnitConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [value, setValue] = useState<string>('');
  const [fromUnit, setFromUnit] = useState<string>('m');
  const [toUnit, setToUnit] = useState<string>('ft');
  const [category, setCategory] = useState<string>('length');
  const [result, setResult] = useState<string>('');

  const units: Record<string, Record<string, number>> = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.34, yd: 0.9144, ft: 0.3048, in: 0.0254 },
    weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.453592, oz: 0.0283495, t: 1000 },
    temperature: { C: 1, F: 1, K: 1 },
    volume: { L: 1, mL: 0.001, gal: 3.78541, qt: 0.946353, pt: 0.473176, cup: 0.236588 },
    speed: { 'km/h': 1, 'mph': 1.60934, 'm/s': 3.6, 'knot': 1.852 }
  };

  const unitLabels: Record<string, string> = {
    m: 'Meters', km: 'Kilometers', cm: 'Centimeters', mm: 'Millimeters',
    mi: 'Miles', yd: 'Yards', ft: 'Feet', in: 'Inches',
    kg: 'Kilograms', g: 'Grams', mg: 'Milligrams', lb: 'Pounds', oz: 'Ounces', t: 'Tonnes',
    C: 'Celsius', F: 'Fahrenheit', K: 'Kelvin',
    L: 'Liters', mL: 'Milliliters', gal: 'Gallons', qt: 'Quarts', pt: 'Pints', cup: 'Cups',
    'km/h': 'km/h', 'mph': 'mph', 'm/s': 'm/s', 'knot': 'Knots'
  };

  const convert = useCallback(() => {
    const val = parseFloat(value);
    if (isNaN(val)) {
      toast({ title: "Error", description: "Invalid number", variant: "destructive" });
      return;
    }
    try {
      if (category === 'temperature') {
        let celsius: number;
        if (fromUnit === 'C') celsius = val;
        else if (fromUnit === 'F') celsius = (val - 32) * 5/9;
        else celsius = val - 273.15;
        
        let res: number;
        if (toUnit === 'C') res = celsius;
        else if (toUnit === 'F') res = celsius * 9/5 + 32;
        else res = celsius + 273.15;
        setResult(res.toFixed(4));
      } else {
        const baseValue = val * units[category][fromUnit];
        const converted = baseValue / units[category][toUnit];
        setResult(converted.toPrecision(8));
      }
    } catch (e) { reportError(e as Error, 'UnitConverter.convert'); }
  }, [value, fromUnit, toUnit, category, toast, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Result copied." }); }
    catch (error) { reportError(error as Error, 'UnitConverter.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Unit Converter</h1><p className="text-sm text-muted-foreground">Convert between different units of measurement</p></div>
        <div className="flex gap-2"><Badge variant="outline">Utilities</Badge><Badge variant="secondary">Units</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Category</Label><select value={category} onChange={(e) => { setCategory(e.target.value); setFromUnit(Object.keys(units[e.target.value])[0]); setToUnit(Object.keys(units[e.target.value])[1]); }} className="border rounded px-3 py-2"><option value="length">Length</option><option value="weight">Weight</option><option value="temperature">Temperature</option><option value="volume">Volume</option><option value="speed">Speed</option></select></div>
        <div><Label>Value</Label><Input type="number" value={value} onChange={(e) => setValue(e.target.value)} className="w-32" /></div>
        <div><Label>From</Label><select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="border rounded px-3 py-2 max-w-[150px]">{Object.entries(units[category]).map(([k]) => <option key={k} value={k}>{unitLabels[k]}</option>)}</select></div>
        <Button onClick={() => { const temp = fromUnit; setFromUnit(toUnit); setToUnit(temp); }}><ArrowLeftRight className="h-4 w-4" /></Button>
        <div><Label>To</Label><select value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="border rounded px-3 py-2 max-w-[150px]">{Object.entries(units[category]).map(([k]) => <option key={k} value={k}>{unitLabels[k]}</option>)}</select></div>
        <Button onClick={convert} disabled={!value}>Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setValue(''); setResult(''); }}><RefreshCw className="h-4 w-4" /></Button>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Result: {value} {unitLabels[fromUnit]} = {result} {unitLabels[toUnit]}</span><Button variant="outline" size="sm" onClick={copyValue}><Copy className="h-4 w-4" /></Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-xl text-center">{result} {unitLabels[toUnit]}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default UnitConverter;