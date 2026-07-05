import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageCompressor: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [compressed, setCompressed] = useState<string | null>(null);
  const [quality, setQuality] = useState<number>(75);
  const [maxWidth, setMaxWidth] = useState<number>(1920);
  const [maxHeight, setMaxHeight] = useState<number>(1080);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [fileName, setFileName] = useState<string>('');

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target?.result as string);
      setFileName(file.name);
      setOriginalSize(file.size);
      setCompressed(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const compress = useCallback(() => {
    if (!image) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) { height = (height * maxWidth) / width; width = maxWidth; }
      if (height > maxHeight) { width = (width * maxHeight) / height; height = maxHeight; }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (ctx) { ctx.drawImage(img, 0, 0, width, height); }
      const dataUrl = canvas.toDataURL('image/jpeg', quality / 100);
      setCompressed(dataUrl);
      const base64Length = dataUrl.split(',')[1]?.length || 0;
      setCompressedSize(Math.ceil(base64Length * 3 / 4));
      toast({ title: "Compressed!", description: `Reduced from ${(originalSize / 1024).toFixed(1)}KB to ${(compressedSize / 1024).toFixed(1)}KB` });
    };
    img.src = image;
  }, [image, quality, maxWidth, maxHeight, originalSize, compressedSize, toast]);

  const downloadCompressed = useCallback(() => {
    if (!compressed) return;
    const link = document.createElement('a');
    link.href = compressed;
    link.download = `compressed-${Date.now()}.jpg`;
    link.click();
    toast({ title: "Downloaded!", description: "Compressed image downloaded." });
  }, [compressed, toast]);

  const clearAll = useCallback(() => { setImage(null); setCompressed(null); setOriginalSize(0); setCompressedSize(0); setFileName(''); }, []);

  React.useEffect(() => { if (image && compressed) compress(); }, [image, quality, maxWidth, maxHeight]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Compressor</h1><p className="text-sm text-muted-foreground">Compress images by reducing quality and dimensions</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Compressor</Badge></div>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={downloadCompressed} disabled={!compressed} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center"><p className="text-sm font-semibold mb-2">Original</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">
                  {image ? <img src={image} alt="Original" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No image</span>}
                </div>
                {originalSize > 0 && <p className="text-xs mt-1">{(originalSize / 1024).toFixed(1)} KB</p>}
              </div>
              <div className="text-center"><p className="text-sm font-semibold mb-2">Compressed</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">
                  {compressed ? <img src={compressed} alt="Compressed" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No compressed image</span>}
                </div>
                {compressedSize > 0 && <p className="text-xs mt-1">{(compressedSize / 1024).toFixed(1)} KB ({((1 - compressedSize / originalSize) * 100).toFixed(1)}% reduction)</p>}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Quality: {quality}%</Label><Input type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(parseInt(e.target.value))} /></div>
            <div><Label>Max Width: {maxWidth}px</Label><Input type="number" value={maxWidth} onChange={(e) => setMaxWidth(parseInt(e.target.value))} /></div>
            <div><Label>Max Height: {maxHeight}px</Label><Input type="number" value={maxHeight} onChange={(e) => setMaxHeight(parseInt(e.target.value))} /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageCompressor;