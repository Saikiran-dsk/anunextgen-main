import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, RefreshCw, Image } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageFormatter: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [format, setFormat] = useState<string>('');
  const [quality, setQuality] = useState<number>(90);
  const [outputFormat, setOutputFormat] = useState<string>('png');

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImage(dataUrl);
      setFileName(file.name);
      setFileSize(file.size);
      
      const img = new Image();
      img.onload = () => {
        setDimensions({ width: img.width, height: img.height });
      };
      img.src = dataUrl;
      
      setFormat(file.type.split('/')[1].toUpperCase());
    };
    reader.readAsDataURL(file);
  }, []);

  const downloadImage = useCallback(() => {
    if (!image) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = dimensions.width;
      canvas.height = dimensions.height;
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL(`image/${outputFormat}`, quality / 100);
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `formatted-${Date.now()}.${outputFormat}`;
        link.click();
      }
    };
    img.src = image;
    toast({ title: "Downloaded!", description: "Image has been downloaded." });
  }, [image, dimensions, quality, outputFormat, toast]);

  const clearAll = useCallback(() => {
    setImage(null);
    setFileName('');
    setFileSize(0);
    setDimensions({ width: 0, height: 0 });
    setFormat('');
  }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Formatter</h1><p className="text-sm text-muted-foreground">Format and convert images</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Formatter</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Upload Image</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center min-h-[200px] border rounded-lg bg-muted">
              {image ? <img src={image} alt="Preview" className="max-w-full max-h-[200px] object-contain" /> : <div className="text-muted-foreground flex items-center gap-2"><Image className="h-8 w-8" /> No image uploaded</div>}
            </div>
            {fileName && <div className="text-sm text-muted-foreground"><strong>File:</strong> {fileName}<br /><strong>Size:</strong> {(fileSize / 1024).toFixed(2)} KB<br /><strong>Dimensions:</strong> {dimensions.width} x {dimensions.height}px<br /><strong>Format:</strong> {format}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Output Options</span>
            <Button variant="outline" size="sm" onClick={downloadImage} disabled={!image} className="gap-2"><Download className="h-4 w-4" /> Download</Button>
          </CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Output Format</Label>
              <select value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} className="w-full border rounded px-3 py-2"><option value="png">PNG</option><option value="jpeg">JPEG</option><option value="webp">WebP</option></select>
            </div>
            <div className="space-y-2"><Label>Quality: {quality}%</Label>
              <Input type="range" min="10" max="100" value={quality} onChange={(e) => setQuality(parseInt(e.target.value))} />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageFormatter;