import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, Download, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageToBase64: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [base64, setBase64] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<number>(0);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setImage(dataUrl);
      setBase64(dataUrl);
      setFileName(file.name);
      setFileSize(file.size);
    };
    reader.readAsDataURL(file);
  }, []);

  const copyBase64 = useCallback(async () => {
    if (!base64) return;
    try { await navigator.clipboard.writeText(base64); toast({ title: "Copied!", description: "Base64 copied to clipboard." }); }
    catch (error) { reportError(error as Error, 'ImageToBase64.copy'); }
  }, [base64, toast, reportError]);

  const downloadBase64 = useCallback(() => {
    if (!base64) return;
    const blob = new Blob([base64], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = `base64-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Downloaded!", description: "Base64 text downloaded." });
  }, [base64, toast]);

  const clearAll = useCallback(() => { setImage(null); setBase64(''); setFileName(''); setFileSize(0); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image to Base64</h1><p className="text-sm text-muted-foreground">Convert images to Base64 encoded strings</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Base64</Badge></div>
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
              {image ? <img src={image} alt="Preview" className="max-w-full max-h-[200px] object-contain" /> : <span className="text-muted-foreground">No image</span>}
            </div>
            {fileName && <div className="text-sm text-muted-foreground"><strong>File:</strong> {fileName}<br /><strong>Size:</strong> {(fileSize / 1024).toFixed(2)} KB<br /><strong>Base64 Length:</strong> {base64.length} chars</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Base64 Output</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={copyBase64} disabled={!base64} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
              <Button variant="outline" size="sm" onClick={downloadBase64} disabled={!base64} className="gap-2"><Download className="h-4 w-4" /> Download</Button></div>
          </CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[300px] w-full rounded-md border"><Textarea value={base64} readOnly className="h-[300px] font-mono text-xs" placeholder="Base64 encoded string will appear here..." /></ScrollArea></CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageToBase64;