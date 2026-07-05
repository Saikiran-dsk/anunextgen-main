import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ColorConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('#3B82F6');
  const [inputFormat, setInputFormat] = useState<string>('hex');
  const [results, setResults] = useState<Record<string, string>>({});

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
  };

  const rgbToHex = (r: number, g: number, b: number) => '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');

  const rgbToHsl = (r: number, g: number, b: number) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
  };

  const hslToRgb = (h: number, s: number, l: number) => {
    h /= 360; s /= 100; l /= 100;
    let r, g, b;
    if (s === 0) { r = g = b = l; }
    else {
      const hue2rgb = (p: number, q: number, t: number) => {
        if (t < 0) t += 1; if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1/3);
    }
    return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  };

  const convert = useCallback(() => {
    try {
      let rgb: { r: number; g: number; b: number } | null = null;
      if (inputFormat === 'hex') {
        rgb = hexToRgb(input);
      } else if (inputFormat === 'rgb') {
        const match = input.match(/(\d+),\s*(\d+),\s*(\d+)/);
        if (match) rgb = { r: parseInt(match[1]), g: parseInt(match[2]), b: parseInt(match[3]) };
      } else if (inputFormat === 'hsl') {
        const match = input.match(/(\d+),\s*(\d+),\s*(\d+)/);
        if (match) rgb = hslToRgb(parseInt(match[1]), parseInt(match[2]), parseInt(match[3]));
      }
      if (!rgb) { toast({ title: "Error", description: "Invalid color format", variant: "destructive" }); return; }
      const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
      const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
      setResults({
        'HEX': hex.toUpperCase(),
        'RGB': `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
        'HSL': `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
        'CMYK': `cmyk(${Math.round((1 - rgb.r/255 - (1 - Math.max(rgb.r/255, rgb.g/255, rgb.b/255))) * 100)}, ${Math.round((1 - rgb.g/255 - (1 - Math.max(rgb.r/255, rgb.g/255, rgb.b/255))) * 100)}, ${Math.round((1 - rgb.b/255 - (1 - Math.max(rgb.r/255, rgb.g/255, rgb.b/255))) * 100)}, ${Math.round((1 - Math.max(rgb.r/255, rgb.g/255, rgb.b/255)) * 100)})`
      });
    } catch (e) { reportError(e as Error, 'ColorConverter.convert'); }
  }, [input, inputFormat, toast, reportError]);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'ColorConverter.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Color Converter</h1><p className="text-sm text-muted-foreground">Convert colors between HEX, RGB, HSL, CMYK</p></div>
        <div className="flex gap-2"><Badge variant="outline">Color Tools</Badge><Badge variant="secondary">Converter</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div><Label>Format</Label><select value={inputFormat} onChange={(e) => setInputFormat(e.target.value)} className="border rounded px-3 py-2"><option value="hex">HEX</option><option value="rgb">RGB</option><option value="hsl">HSL</option></select></div>
        <div className="flex-1"><Label>Color Value</Label><Input value={input} onChange={(e) => setInput(e.target.value)} placeholder={inputFormat === 'hex' ? '#3B82F6' : 'r, g, b'} /></div>
        <Button onClick={convert} className="gap-2">Convert</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput('#3B82F6'); setInputFormat('hex'); setResults({}); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {Object.keys(results).length > 0 && (
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(results).map(([format, value]) => (
            <Card key={format}><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>{format}</span><Button variant="outline" size="sm" onClick={() => copyValue(value, format)}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono">{value}</div></CardContent></Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ColorConverter;