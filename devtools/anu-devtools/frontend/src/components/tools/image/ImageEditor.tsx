import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, RefreshCw, RotateCw, FlipHorizontal, FlipVertical } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageEditor: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [blur, setBlur] = useState<number>(0);
  const [rotate, setRotate] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setImage(ev.target?.result as string); };
    reader.readAsDataURL(file);
  }, []);

  const downloadImage = useCallback(() => {
    if (!image) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      if (ctx) {
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotate * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl; link.download = `edited-${Date.now()}.png`;
        link.click();
      }
    };
    img.src = image;
    toast({ title: "Downloaded!", description: "Edited image downloaded." });
  }, [image, brightness, contrast, saturation, blur, rotate, flipH, flipV, toast]);

  const reset = useCallback(() => { setBrightness(100); setContrast(100); setSaturation(100); setBlur(0); setRotate(0); setFlipH(false); setFlipV(false); }, []);

  const filterStyle = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) blur(${blur}px)`;
  const transformStyle = `rotate(${rotate}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`;

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Editor</h1><p className="text-sm text-muted-foreground">Edit images with filters and transforms</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Editor</Badge></div>
      </div>
      <div className="flex gap-2 flex-wrap">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={() => setRotate(r => (r + 90) % 360)} className="gap-2"><RotateCw className="h-4 w-4" /> Rotate</Button>
        <Button variant="outline" size="sm" onClick={() => setFlipH(f => !f)} className="gap-2"><FlipHorizontal className="h-4 w-4" /> Flip H</Button>
        <Button variant="outline" size="sm" onClick={() => setFlipV(f => !f)} className="gap-2"><FlipVertical className="h-4 w-4" /> Flip V</Button>
        <Button variant="outline" size="sm" onClick={reset} className="gap-2"><RefreshCw className="h-4 w-4" /> Reset</Button>
        <Button variant="outline" size="sm" onClick={downloadImage} disabled={!image} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[350px] w-full rounded-md border flex items-center justify-center bg-muted">
              {image ? <img src={image} alt="Preview" style={{ filter: filterStyle, transform: transformStyle, transition: 'all 0.2s' }} className="max-w-full max-h-[350px]" /> : <span className="text-muted-foreground">Upload an image</span>}
            </ScrollArea>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Adjustments</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Brightness: {brightness}%</Label><Input type="range" min="0" max="200" value={brightness} onChange={(e) => setBrightness(parseInt(e.target.value))} /></div>
            <div><Label>Contrast: {contrast}%</Label><Input type="range" min="0" max="200" value={contrast} onChange={(e) => setContrast(parseInt(e.target.value))} /></div>
            <div><Label>Saturation: {saturation}%</Label><Input type="range" min="0" max="200" value={saturation} onChange={(e) => setSaturation(parseInt(e.target.value))} /></div>
            <div><Label>Blur: {blur}px</Label><Input type="range" min="0" max="20" value={blur} onChange={(e) => setBlur(parseInt(e.target.value))} /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageEditor;