import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, FileText } from 'lucide-react';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageMetadata: React.FC<{ className?: string }> = ({ className }) => {
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<Record<string, string>>({});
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
        const meta: Record<string, string> = {
          'File Name': file.name,
          'File Size': `${(file.size / 1024).toFixed(2)} KB (${file.size} bytes)`,
          'MIME Type': file.type,
          'Format': file.type.split('/')[1]?.toUpperCase() || 'Unknown',
          'Width': `${img.width} px`,
          'Height': `${img.height} px`,
          'Aspect Ratio': `${(img.width / img.height).toFixed(2)}`,
          'Orientation': img.width > img.height ? 'Landscape' : img.width < img.height ? 'Portrait' : 'Square',
          'Megapixels': `${((img.width * img.height) / 1000000).toFixed(2)} MP`,
          'Color Depth': '24-bit (estimated)',
          'Last Modified': new Date(file.lastModified).toLocaleString()
        };
        setMetadata(meta);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }, []);

  const clearAll = useCallback(() => { setImage(null); setMetadata({}); setFileName(''); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Metadata</h1><p className="text-sm text-muted-foreground">View image metadata and properties</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Metadata</Badge></div>
      </div>
      <div className="flex gap-2">
        <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
          <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label>
        <Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Image Preview</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center justify-center min-h-[300px] border rounded-lg bg-muted">
              {image ? <img src={image} alt="Preview" className="max-w-full max-h-[300px] object-contain" /> : <div className="text-muted-foreground flex items-center gap-2"><FileText className="h-8 w-8" /> No image uploaded</div>}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] w-full rounded-md border">
              {Object.keys(metadata).length > 0 ? (
                <table className="w-full text-sm">
                  <tbody>
                    {Object.entries(metadata).map(([key, value]) => (
                      <tr key={key} className="border-b last:border-0">
                        <td className="p-2 font-semibold bg-muted">{key}</td>
                        <td className="p-2">{value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <div className="h-[300px] flex items-center justify-center text-muted-foreground">Upload an image to view metadata</div>}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageMetadata;