import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ContrastChecker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [fgColor, setFgColor] = useState<string>('#000000');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [ratio, setRatio] = useState<number>(0);
  const [wcag, setWcag] = useState<{ AA: boolean; AAA: boolean; AALarge: boolean; AAALarge: boolean } | null>(null);

  const getLuminance = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return 0;
    const [r, g, b] = [parseInt(result[1], 16), parseInt(result[2], 16), parseInt(result[3], 16)].map(v => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };

  const checkContrast = useCallback(() => {
    try {
      const l1 = getLuminance(fgColor);
      const l2 = getLuminance(bgColor);
      const lighter = Math.max(l1, l2);
      const darker = Math.min(l1, l2);
      const contrastRatio = (lighter + 0.05) / (darker + 0.05);
      setRatio(Math.round(contrastRatio * 100) / 100);
      setWcag({
        AA: contrastRatio >= 4.5,
        AAA: contrastRatio >= 7,
        AALarge: contrastRatio >= 3,
        AAALarge: contrastRatio >= 4.5
      });
    } catch (e) { reportError(e as Error, 'ContrastChecker.check'); }
  }, [fgColor, bgColor, reportError]);

  const copyValue = useCallback(async (text: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Copied." }); }
    catch (error) { reportError(error as Error, 'ContrastChecker.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Contrast Checker</h1><p className="text-sm text-muted-foreground">Check color contrast for WCAG accessibility</p></div>
        <div className="flex gap-2"><Badge variant="outline">Color Tools</Badge><Badge variant="secondary">Contrast</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Foreground (Text)</Label><Input type="color" value={fgColor} onChange={(e) => setFgColor(e.target.value)} className="w-20 h-10" /></div>
        <div><Label>Background</Label><Input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-20 h-10" /></div>
        <Button onClick={checkContrast} className="gap-2">Check Contrast</Button>
      </div>
      {ratio > 0 && (
        <div className="space-y-4">
          <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><div className="text-4xl font-bold">{ratio}:1</div><div className="text-sm text-muted-foreground">Contrast Ratio</div></div><div className="p-4 rounded-lg border-2" style={{ backgroundColor: bgColor, color: fgColor }}><span className="text-2xl font-bold">Aa</span><span className="text-lg ml-2">Sample Text</span></div></div></CardContent></Card>
          <div className="grid grid-cols-2 gap-4">
            <Card><CardContent className="pt-6"><div className="flex items-center gap-2">{wcag?.AA ? <CheckCircle className="text-green-600" /> : <XCircle className="text-red-600" />}<div><div className="font-semibold">AA Normal Text</div><div className="text-sm text-muted-foreground">≥ 4.5:1</div></div></div></CardContent></Card>
            <Card><CardContent className="pt-6"><div className="flex items-center gap-2">{wcag?.AAA ? <CheckCircle className="text-green-600" /> : <XCircle className="text-red-600" />}<div><div className="font-semibold">AAA Normal Text</div><div className="text-sm text-muted-foreground">≥ 7:1</div></div></div></CardContent></Card>
            <Card><CardContent className="pt-6"><div className="flex items-center gap-2">{wcag?.AALarge ? <CheckCircle className="text-green-600" /> : <XCircle className="text-red-600" />}<div><div className="font-semibold">AA Large Text</div><div className="text-sm text-muted-foreground">≥ 3:1</div></div></div></CardContent></Card>
            <Card><CardContent className="pt-6"><div className="flex items-center gap-2">{wcag?.AAALarge ? <CheckCircle className="text-green-600" /> : <XCircle className="text-red-600" />}<div><div className="font-semibold">AAA Large Text</div><div className="text-sm text-muted-foreground">≥ 4.5:1</div></div></div></CardContent></Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContrastChecker;