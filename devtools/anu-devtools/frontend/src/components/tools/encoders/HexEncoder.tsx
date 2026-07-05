import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ArrowRightLeft, Copy, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const HexEncoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [prefix, setPrefix] = useState<string>('0x');
  const [delimiter, setDelimiter] = useState<string>(' ');

  const encodeHex = (text: string) => {
    return Array.from(text).map(c => prefix + c.charCodeAt(0).toString(16).toUpperCase()).join(delimiter);
  };
  const decodeHex = (hex: string) => {
    const cleaned = hex.replace(new RegExp(prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '');
    const parts = cleaned.split(delimiter || ' ').filter(Boolean);
    return parts.map(p => String.fromCharCode(parseInt(p, 16))).join('');
  };

  const process = useCallback(() => {
    if (!input) return;
    try {
      setOutput(mode === 'encode' ? encodeHex(input) : decodeHex(input));
    } catch (e) {
      reportError(e as Error, 'HexEncoder.process');
      toast({ title: "Error", description: "Invalid input", variant: "destructive" });
    }
  }, [input, mode, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Output copied." }); }
    catch (error) { reportError(error as Error, 'HexEncoder.copy'); }
  }, [output, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Hex Encoder/Decoder</h1><p className="text-sm text-muted-foreground">Encode and decode hexadecimal strings</p></div>
        <div className="flex gap-2"><Badge variant="outline">Encoders</Badge><Badge variant="secondary">Hex</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div className="flex gap-2"><Button variant={mode === 'encode' ? 'default' : 'outline'} onClick={() => setMode('encode')}>Encode</Button>
          <Button variant={mode === 'decode' ? 'default' : 'outline'} onClick={() => setMode('decode')}>Decode</Button></div>
        <div className="flex gap-2 items-center"><label className="text-sm">Prefix:</label><Input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="w-20" /></div>
        <div className="flex gap-2 items-center"><label className="text-sm">Delimiter:</label><Input value={delimiter} onChange={(e) => setDelimiter(e.target.value)} className="w-20" /></div>
        <Button onClick={process} className="gap-2"><ArrowRightLeft className="h-4 w-4" /> Process</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to encode or hex to decode..." className="h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Output</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Output will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default HexEncoder;