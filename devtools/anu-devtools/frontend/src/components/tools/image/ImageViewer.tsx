import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageViewer: React.FC<{ className?: string }> = ({ className }) => {
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState<number>(100);
  const [fileName, setFileName] = useState<string>('');

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => { setImage(ev.target?.result as string); setFileName(file.name); };
    reader.readAsDataURL(file);
  }, []);

  const clearAll = useCallback(() => { setImage(null); setZoom(100); setFileName(''); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Viewer</h1><p className="text-sm text-muted-foreground">View images with zoom controls</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Viewer</Badge></div>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={() => setZoom(z => Math.min(z + 25, 300))} className="gap-2"><ZoomIn className="h-4 w-4" /> Zoom In</Button>
        <Button variant="outline" size="sm" onClick={() => setZoom(z => Math.max(z - 25, 25))} className="gap-2"><ZoomOut className="h-4 w-4" /> Zoom Out</Button>
        <Button variant="outline" size="sm" onClick={() => setZoom(100)} className="gap-2"><RefreshCw className="h-4 w-4" /> Reset</Button>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2">Clear</Button>
      </div>
      <Card>
        <CardHeader><CardTitle>{fileName || 'Image Viewer'} {image && <Badge variant="outline" className="ml-2">Zoom: {zoom}%</Badge>}</CardTitle></CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px] w-full rounded-md border flex items-center justify-center bg-muted">
            {image ? <img src={image} alt="View" style={{ transform: `scale(${zoom / 100})`, transition: 'transform 0.2s' }} className="max-w-none" /> : <span className="text-muted-foreground">Upload an image to view</span>}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default ImageViewer;