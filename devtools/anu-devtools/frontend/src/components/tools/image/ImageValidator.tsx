import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Upload, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const ImageValidator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [image, setImage] = useState<string | null>(null);
  const [validationResults, setValidationResults] = useState<Array<{ name: string; status: 'pass' | 'fail'; message: string }>>([]);
  const [fileInfo, setFileInfo] = useState({ name: '', size: 0, type: '' });
  const [maxSize, setMaxSize] = useState<number>(5);
  const [allowedFormats, setAllowedFormats] = useState<string>('png,jpg,jpeg,gif,webp');

  const validateImage = useCallback((file: File) => {
    const results: Array<{ name: string; status: 'pass' | 'fail'; message: string }> = [];
    const format = file.type.split('/')[1];
    const sizeMB = file.size / (1024 * 1024);

    // Check file size
    if (sizeMB <= maxSize) {
      results.push({ name: 'File Size', status: 'pass', message: `${sizeMB.toFixed(2)} MB (max: ${maxSize} MB)` });
    } else {
      results.push({ name: 'File Size', status: 'fail', message: `${sizeMB.toFixed(2)} MB exceeds ${maxSize} MB limit` });
    }

    // Check format
    const allowed = allowedFormats.split(',').map(f => f.trim().toLowerCase());
    if (allowed.includes(format.toLowerCase())) {
      results.push({ name: 'File Format', status: 'pass', message: `${format.toUpperCase()} is allowed` });
    } else {
      results.push({ name: 'File Format', status: 'fail', message: `${format.toUpperCase()} not in allowed formats: ${allowedFormats}` });
    }

    // Check if valid image
    if (file.type.startsWith('image/')) {
      results.push({ name: 'Valid Image', status: 'pass', message: 'File is a valid image' });
    } else {
      results.push({ name: 'Valid Image', status: 'fail', message: 'File is not a valid image' });
    }

    setValidationResults(results);
    if (results.every(r => r.status === 'pass')) {
      toast({ title: "Validation Passed", description: "Image passed all validation checks." });
    }
  }, [maxSize, allowedFormats, toast]);

  const handleUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImage(ev.target?.result as string);
      setFileInfo({ name: file.name, size: file.size, type: file.type });
      validateImage(file);
    };
    reader.readAsDataURL(file);
  }, [validateImage]);

  const clearAll = useCallback(() => { setImage(null); setValidationResults([]); setFileInfo({ name: '', size: 0, type: '' }); }, []);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Image Validator</h1><p className="text-sm text-muted-foreground">Validate image files</p></div>
        <div className="flex gap-2"><Badge variant="outline">Image Tools</Badge><Badge variant="secondary">Validator</Badge></div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Upload Image</span>
            <div className="flex gap-2"><Button variant="outline" size="sm" onClick={clearAll} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
              <Label htmlFor="upload" className="cursor-pointer"><Button variant="outline" size="sm" className="gap-2"><Upload className="h-4 w-4" /> Upload</Button>
                <Input id="upload" type="file" accept="image/*" onChange={handleUpload} className="hidden" /></Label></div>
          </CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center min-h-[150px] border rounded-lg bg-muted">
              {image ? <img src={image} alt="Preview" className="max-w-full max-h-[150px] object-contain" /> : <span className="text-muted-foreground">No image</span>}
            </div>
            {fileInfo.name && <div className="text-sm text-muted-foreground"><strong>File:</strong> {fileInfo.name}<br /><strong>Size:</strong> {(fileInfo.size / 1024).toFixed(2)} KB<br /><strong>Type:</strong> {fileInfo.type}</div>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Validation Results</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Max Size (MB)</Label><Input type="number" value={maxSize} onChange={(e) => setMaxSize(parseFloat(e.target.value))} className="w-32" /></div>
            <div className="space-y-2"><Label>Allowed Formats (comma-separated)</Label><Input value={allowedFormats} onChange={(e) => setAllowedFormats(e.target.value)} /></div>
            <ScrollArea className="h-[150px] rounded-md border">
              {validationResults.length > 0 ? validationResults.map((r, i) => (
                <div key={i} className={`p-2 flex items-center gap-2 ${r.status === 'pass' ? 'bg-green-50' : 'bg-red-50'}`}>
                  {r.status === 'pass' ? <CheckCircle className="h-4 w-4 text-green-500" /> : <AlertCircle className="h-4 w-4 text-red-500" />}
                  <span className="text-sm"><strong>{r.name}:</strong> {r.message}</span>
                </div>
              )) : <div className="p-4 text-muted-foreground">Upload an image to validate</div>}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImageValidator;