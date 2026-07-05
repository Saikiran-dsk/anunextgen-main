import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ColorPicker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [color, setColor] = useState<string>('#3B82F6');
  const [rgb, setRgb] = useState({ r: 0, g: 0, b: 0 });
  const [hsl, setHsl] = useState({ h: 0, s: 0, l: 0 });

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 0, g: 0, b: 0 };
  };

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

  const handleColorChange = useCallback((newColor: string) => {
    setColor(newColor);
    const rgbVal = hexToRgb(newColor);
    setRgb(rgbVal);
    setHsl(rgbToHsl(rgbVal.r, rgbVal.g, rgbVal.b));
  }, []);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'ColorPicker.copy'); }
  }, [toast, reportError]);

  React.useEffect(() => {
    handleColorChange(color);
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Color Picker</h1><p className="text-sm text-muted-foreground">Pick and convert colors between formats</p></div>
        <div className="flex gap-2"><Badge variant="outline">Color Tools</Badge><Badge variant="secondary">Picker</Badge></div>
      </div>
      <div className="flex gap-6 items-start">
        <div className="space-y-4">
          <div><Label>Pick a Color</Label><Input type="color" value={color} onChange={(e) => handleColorChange(e.target.value)} className="w-32 h-16 cursor-pointer" /></div>
          <div className="w-32 h-32 rounded-lg border-2 border-gray-200" style={{ backgroundColor: color }}></div>
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1"><Label>HEX</Label><div className="flex gap-2"><Input value={color.toUpperCase()} onChange={(e) => handleColorChange(e.target.value)} className="font-mono" /><Button variant="outline" size="sm" onClick={() => copyValue(color.toUpperCase(), 'HEX')}><Copy className="h-4 w-4" /></Button></div></div>
          </div>
          <div className="flex gap-4 items-center">
            <div className="flex-1"><Label>RGB</Label><div className="flex gap-2"><Input value={`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`} readOnly className="font-mono" /><Button variant="outline" size="sm" onClick={() => copyValue(`rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`, 'RGB')}><Copy className="h-4 w-4" /></Button></div></div>
          </div>
          <div className="flex gap-4 items-center">
            <div className="flex-1"><Label>HSL</Label><div className="flex gap-2"><Input value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} readOnly className="font-mono" /><Button variant="outline" size="sm" onClick={() => copyValue(`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`, 'HSL')}><Copy className="h-4 w-4" /></Button></div></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;