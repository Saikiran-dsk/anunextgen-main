import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ColorPicker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [color, setColor] = useState<string>('#3B82F6');
  const [rgb, setRgb] = useState<string>('');
  const [hsl, setHsl] = useState<string>('');

  const hexToRgb = useCallback((hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '';
  }, []);

  const rgbToHsl = useCallback((r: number, g: number, b: number) => {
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
    return `${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%`;
  }, []);

  const updateColor = useCallback((newColor: string) => {
    setColor(newColor);
    const rgbStr = hexToRgb(newColor);
    setRgb(rgbStr);
    if (rgbStr) {
      const [r, g, b] = rgbStr.split(',').map(Number);
      setHsl(rgbToHsl(r, g, b));
    }
  }, [hexToRgb, rgbToHsl]);

  const copyValue = useCallback(async (value: string, format: string) => {
    try { await navigator.clipboard.writeText(value); toast({ title: "Copied!", description: `${format} value copied.` }); }
    catch (error) { reportError(error as Error, 'ColorPicker.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Color Picker</h1><p className="text-sm text-muted-foreground">Pick and convert colors between formats</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">Color</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Color Selection</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input type="color" value={color} onChange={(e) => updateColor(e.target.value)} className="w-20 h-20 cursor-pointer" />
              </div>
              <div className="flex-1 space-y-2">
                <div><Label>HEX</Label><div className="flex gap-2"><Input value={color} onChange={(e) => updateColor(e.target.value)} className="font-mono" /><Button variant="outline" size="sm" onClick={() => copyValue(color, 'HEX')}><Copy className="h-3 w-3" /></Button></div></div>
                <div><Label>RGB</Label><div className="flex gap-2"><Input value={rgb ? `rgb(${rgb})` : ''} readOnly className="font-mono" /><Button variant="outline" size="sm" onClick={() => rgb && copyValue(`rgb(${rgb})`, 'RGB')}><Copy className="h-3 w-3" /></Button></div></div>
                <div><Label>HSL</Label><div className="flex gap-2"><Input value={hsl ? `hsl(${hsl})` : ''} readOnly className="font-mono" /><Button variant="outline" size="sm" onClick={() => hsl && copyValue(`hsl(${hsl})`, 'HSL')}><Copy className="h-3 w-3" /></Button></div></div>
              </div>
            </div>
            <div className="p-4 rounded-lg border" style={{ backgroundColor: color }}><p className="text-center font-semibold" style={{ color: parseInt(color.slice(1), 16) > 0xffffff / 2 ? '#000' : '#fff' }}>Preview Text</p></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Color Values</CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border">
            <div className="p-4 space-y-4">
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">HEX</div><div className="font-mono text-lg">{color}</div></div>
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">RGB</div><div className="font-mono text-lg">rgb({rgb})</div></div>
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">HSL</div><div className="font-mono text-lg">hsl({hsl})</div></div>
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">CSS</div><div className="font-mono text-sm">color: {color};<br/>background-color: {color};</div></div>
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">RGBA</div><div className="font-mono text-lg">rgba({rgb}, 1)</div></div>
              <div className="p-3 bg-muted rounded"><div className="text-xs text-muted-foreground">HSLA</div><div className="font-mono text-lg">hsla({hsl}, 1)</div></div>
            </div>
          </ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ColorPicker;