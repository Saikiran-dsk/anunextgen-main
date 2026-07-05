import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Palette } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const PaletteGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [baseColor, setBaseColor] = useState<string>('#3B82F6');
  const [scheme, setScheme] = useState<string>('analogous');
  const [palette, setPalette] = useState<string[]>([]);

  const hexToHsl = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return { h: 0, s: 0, l: 0 };
    let r = parseInt(result[1], 16) / 255, g = parseInt(result[2], 16) / 255, b = parseInt(result[3], 16) / 255;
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
    return { h: h * 360, s: s * 100, l: l * 100 };
  };

  const hslToHex = (h: number, s: number, l: number) => {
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
    return '#' + [r, g, b].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  };

  const generate = useCallback(() => {
    try {
      const hsl = hexToHsl(baseColor);
      let colors: string[] = [];
      switch (scheme) {
        case 'analogous':
          colors = [-30, 0, 30].map(offset => hslToHex((hsl.h + offset + 360) % 360, hsl.s, hsl.l));
          break;
        case 'complementary':
          colors = [0, 180].map(offset => hslToHex((hsl.h + offset) % 360, hsl.s, hsl.l));
          break;
        case 'triadic':
          colors = [0, 120, 240].map(offset => hslToHex((hsl.h + offset) % 360, hsl.s, hsl.l));
          break;
        case 'split-complementary':
          colors = [0, 150, 210].map(offset => hslToHex((hsl.h + offset) % 360, hsl.s, hsl.l));
          break;
        case 'monochromatic':
          colors = [0.3, 0.5, 0.7, 0.9].map(lightness => hslToHex(hsl.h, hsl.s, lightness * 100));
          break;
        default:
          colors = [baseColor];
      }
      setPalette(colors);
    } catch (e) { reportError(e as Error, 'PaletteGenerator.generate'); }
  }, [baseColor, scheme, reportError]);

  const copyValue = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Color copied." }); }
    catch (error) { reportError(error as Error, 'PaletteGenerator.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Palette Generator</h1><p className="text-sm text-muted-foreground">Generate color palettes from a base color</p></div>
        <div className="flex gap-2"><Badge variant="outline">Color Tools</Badge><Badge variant="secondary">Palette</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Base Color</Label><Input type="color" value={baseColor} onChange={(e) => setBaseColor(e.target.value)} className="w-20 h-10" /></div>
        <div><Label>Scheme</Label><select value={scheme} onChange={(e) => setScheme(e.target.value)} className="border rounded px-3 py-2"><option value="analogous">Analogous</option><option value="complementary">Complementary</option><option value="triadic">Triadic</option><option value="split-complementary">Split-Complementary</option><option value="monochromatic">Monochromatic</option></select></div>
        <Button onClick={generate} className="gap-2"><Palette className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => setPalette([])} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {palette.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Generated Palette ({scheme})</CardTitle></CardHeader>
          <CardContent>
            <div className="flex gap-2 flex-wrap">
              {palette.map((color, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-lg border-2 border-gray-200 cursor-pointer" style={{ backgroundColor: color }} onClick={() => copyValue(color)} title="Click to copy"></div>
                  <span className="text-xs font-mono">{color.toUpperCase()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PaletteGenerator;