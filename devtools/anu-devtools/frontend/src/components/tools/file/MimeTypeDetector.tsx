import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, File } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MimeTypeDetector: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [filename, setFilename] = useState<string>('');
  const [result, setResult] = useState<{ extension: string; mimeType: string; category: string } | null>(null);

  const mimeTypes: Record<string, { mime: string; category: string }> = {
    '.html': { mime: 'text/html', category: 'Text' },
    '.css': { mime: 'text/css', category: 'Text' },
    '.js': { mime: 'application/javascript', category: 'Text' },
    '.json': { mime: 'application/json', category: 'Data' },
    '.xml': { mime: 'application/xml', category: 'Data' },
    '.txt': { mime: 'text/plain', category: 'Text' },
    '.pdf': { mime: 'application/pdf', category: 'Document' },
    '.doc': { mime: 'application/msword', category: 'Document' },
    '.docx': { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', category: 'Document' },
    '.xls': { mime: 'application/vnd.ms-excel', category: 'Data' },
    '.xlsx': { mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', category: 'Data' },
    '.ppt': { mime: 'application/vnd.ms-powerpoint', category: 'Document' },
    '.pptx': { mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', category: 'Document' },
    '.jpg': { mime: 'image/jpeg', category: 'Image' },
    '.jpeg': { mime: 'image/jpeg', category: 'Image' },
    '.png': { mime: 'image/png', category: 'Image' },
    '.gif': { mime: 'image/gif', category: 'Image' },
    '.svg': { mime: 'image/svg+xml', category: 'Image' },
    '.webp': { mime: 'image/webp', category: 'Image' },
    '.mp3': { mime: 'audio/mpeg', category: 'Audio' },
    '.wav': { mime: 'audio/wav', category: 'Audio' },
    '.mp4': { mime: 'video/mp4', category: 'Video' },
    '.avi': { mime: 'video/x-msvideo', category: 'Video' },
    '.zip': { mime: 'application/zip', category: 'Archive' },
    '.rar': { mime: 'application/vnd.rar', category: 'Archive' },
    '.tar': { mime: 'application/x-tar', category: 'Archive' },
    '.gz': { mime: 'application/gzip', category: 'Archive' },
    '.csv': { mime: 'text/csv', category: 'Data' },
    '.py': { mime: 'text/x-python', category: 'Code' },
    '.java': { mime: 'text/x-java-source', category: 'Code' },
    '.c': { mime: 'text/x-c', category: 'Code' },
    '.cpp': { mime: 'text/x-c++', category: 'Code' },
    '.ts': { mime: 'text/typescript', category: 'Code' },
    '.tsx': { mime: 'text/typescript', category: 'Code' },
    '.jsx': { mime: 'text/jsx', category: 'Code' }
  };

  const detect = useCallback(() => {
    if (!filename) return;
    try {
      const ext = '.' + filename.split('.').pop()?.toLowerCase();
      const info = mimeTypes[ext] || { mime: 'application/octet-stream', category: 'Unknown' };
      setResult({ extension: ext, mimeType: info.mime, category: info.category });
    } catch (e) { reportError(e as Error, 'MimeTypeDetector.detect'); }
  }, [filename, reportError]);

  const copyValue = useCallback(async (text: string, label: string) => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: `${label} copied.` }); }
    catch (error) { reportError(error as Error, 'MimeTypeDetector.copy'); }
  }, [toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">MIME Type Detector</h1><p className="text-sm text-muted-foreground">Detect MIME type from file extension</p></div>
        <div className="flex gap-2"><Badge variant="outline">File & Data</Badge><Badge variant="secondary">MIME</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1"><Label>Filename</Label><Input value={filename} onChange={(e) => setFilename(e.target.value)} placeholder="example.pdf" /></div>
        <Button onClick={detect} disabled={!filename} className="gap-2"><File className="h-4 w-4" /> Detect</Button>
        <Button variant="outline" size="sm" onClick={() => { setFilename(''); setResult(null); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {result && (
        <div className="grid grid-cols-3 gap-4">
          <Card><CardHeader><CardTitle className="text-sm">Extension</CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono">{result.extension}</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="flex items-center justify-between text-sm"><span>MIME Type</span><Button variant="outline" size="sm" onClick={() => copyValue(result.mimeType, 'MIME Type')}><Copy className="h-3 w-3" /></Button></CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono text-sm break-all">{result.mimeType}</div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Category</CardTitle></CardHeader><CardContent><div className="p-3 bg-muted rounded font-mono"><Badge>{result.category}</Badge></div></CardContent></Card>
        </div>
      )}
    </div>
  );
};

export default MimeTypeDetector;