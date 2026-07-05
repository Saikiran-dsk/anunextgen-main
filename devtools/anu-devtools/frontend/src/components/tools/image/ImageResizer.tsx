import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, RefreshCw, Link2, LinkOff } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageResizer: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [resized, setResized] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState({ width: 0, height: 0 });
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [aspectRatio, setAspectRatio] = useState<boolean>(true);
  const [fileName, setFileName] = useState<string>('');

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImage(dataUrl);
      setFileName(file.name);
      const img = new Image();
      img.onload = () => {
        setOriginalDims({ width: img.width, height: img.height });
        setWidth(img.width);
        setHeight(img.height);
      };
      img.src = dataUrl;
      setResized(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleWidthChange = useCallback((w: number) => {
    setWidth(w);
    if (aspectRatio && originalDims.width > 0) {
      const ratio = w / originalDims.width;
      setHeight(Math.round(originalDims.height * ratio));
    }
  }, [aspectRatio, originalDims]);

  const handleHeightChange = useCallback((h: number) => {
    setHeight(h);
    if (aspectRatio && originalDims.height > 0) {
      const ratio = h / originalDims.height;
      setWidth(Math.round(originalDims.width * ratio));
    }
  }, [aspectRatio, originalDims]);

  const resize = useCallback(() => {
    if (!image || width <= 0 || height <= 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      if (ctx) { ctx.drawImage(img, 0, 0, width, height); }
      const dataUrl = canvas.toDataURL('image/png');
      setResized(dataUrl);
      toast({ title: "Resized!", description: `Image resized to ${width}x${height}px` });
    };
    img.src = image;
  }, [image, width, height, toast]);

  const downloadResized = useCallback(() => {
    if (!resized) return;
    const link = document.createElement('a');
    link.href = resized; link.download = `resized-${Date.now()}.png`;
    link.click();
    toast({ title: "Downloaded!", description: "Resized image downloaded." });
  }, [resized, toast]);

  const clearAll = useCallback(() => { setImage(null); setResized(null); setOriginalDims({ width: 0, height: 0 }); setWidth(0); setHeight(0); setFileName(''); }, []);

  React.useEffect(() => { if (image && width > 0 && height > 0) resize(); }, [width, height]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Resizer</h1><p className="text-sm text-muted-foreground">Resize images to specific dimensions</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Resizer</Badge></div>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={downloadResized} disabled={!resized} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center"><p className="text-sm font-semibold mb-2">Original ({originalDims.width}x{originalDims.height})</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">{image ? <img src={image} alt="Original" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No image</span>}</div>
              </div>
              <div className="text-center"><p className="text-sm font-semibold mb-2">Resized ({width}x{height})</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">{resized ? <img src={resized} alt="Resized" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No resized image</span>}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Dimensions</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Width (px)</Label><Input type="number" value={width} onChange={(e) => handleWidthChange(parseInt(e.target.value))} /></div>
            <div><Label>Height (px)</Label><Input type="number" value={height} onChange={(e) => handleHeightChange(parseInt(e.target.value))} /></div>
            <div className="flex items-center gap-2"><Button variant="outline" size="sm" onClick={() => setAspectRatio(!aspectRatio)} className="gap-2">{aspectRatio ? <Link2 className="h-4 w-4" /> : <LinkOff className="h-4 w-4" />}{aspectRatio ? 'Lock Ratio' : 'Unlock Ratio'}</Button></div>
            <div className="text-xs text-muted-foreground"><p>Presets:</p>
              <div className="flex flex-wrap gap-1 mt-1">
                <Button variant="outline" size="sm" onClick={() => { handleWidthChange(1920); }} className="text-xs">1920x1080</Button>
                <Button variant="outline" size="sm" onClick={() => { handleWidthChange(1280); }} className="text-xs">1280x720</Button>
                <Button variant="outline" size="sm" onClick={() => { handleWidthChange(800); }} className="text-xs">800x600</Button>
                <Button variant="outline" size="sm" onClick={() => { handleWidthChange(1080); }} className="text-xs">1080x1080</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageResizer;