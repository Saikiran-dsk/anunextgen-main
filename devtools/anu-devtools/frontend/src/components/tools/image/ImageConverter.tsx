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

const ImageConverter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [converted, setConverted] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<string>('png');
  const [quality, setQuality] = useState<number>(90);
  const [fileName, setFileName] = useState<string>('');
  const [originalFormat, setOriginalFormat] = useState<string>('');

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target?.result as string);
      setFileName(file.name);
      setOriginalFormat(file.type.split('/')[1].toUpperCase());
      setConverted(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const convert = useCallback(() => {
    if (!image) return;
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (ctx) { ctx.drawImage(img, 0, 0); }
      const mimeType = `image/${outputFormat}`;
      const dataUrl = canvas.toDataURL(mimeType, quality / 100);
      setConverted(dataUrl);
      toast({ title: "Converted!", description: `Image converted to ${outputFormat.toUpperCase()}` });
    };
    img.src = image;
  }, [image, outputFormat, quality, toast]);

  const downloadConverted = useCallback(() => {
    if (!converted) return;
    const link = document.createElement('a');
    link.href = converted;
    link.download = `converted-${Date.now()}.${outputFormat}`;
    link.click();
    toast({ title: "Downloaded!", description: "Converted image downloaded." });
  }, [converted, outputFormat, toast]);

  const clearAll = useCallback(() => { setImage(null); setConverted(null); setFileName(''); setOriginalFormat(''); }, []);

  React.useEffect(() => { if (image) convert(); }, [image, outputFormat, quality]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Converter</h1><p className="text-sm text-muted-foreground">Convert images between formats</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Converter</Badge></div>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        <Button variant="outline" size="sm" onClick={downloadConverted} disabled={!converted} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Preview</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center"><p className="text-sm font-semibold mb-2">Original ({originalFormat})</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">{image ? <img src={image} alt="Original" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No image</span>}</div>
              </div>
              <div className="text-center"><p className="text-sm font-semibold mb-2">Converted ({outputFormat.toUpperCase()})</p>
                <div className="flex items-center justify-center min-h-[200px] border rounded bg-muted">{converted ? <img src={converted} alt="Converted" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No converted image</span>}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Output Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Output Format</Label>
              <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="w-full border rounded px-3 py-2"><option value="png">PNG</option><option value="jpeg">JPEG</option><option value="webp">WebP</option><option value="bmp">BMP</option></select>
            </div>
            <div><Label>Quality: {quality}%</Label><Input type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(parseInt(e.target.value))} /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageConverter;