import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { ArrowRightLeft, Copy, RefreshCw, Volume2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const MorseCodeEncoder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');

  const morseCode: Record<string, string> = {
    'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
    'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
    'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
    'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
    'Y': '-.--', 'Z': '--..', '0': '-----', '1': '.----', '2': '..---',
    '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...',
    '8': '---..', '9': '----.', ' ': '/'
  };
  const reverseMorse = Object.fromEntries(Object.entries(morseCode).map(([k, v]) => [v, k]));

  const encodeMorse = (text: string) => text.toUpperCase().split('').map(c => morseCode[c] || '').join(' ');
  const decodeMorse = (morse: string) => morse.split(' ').map(m => reverseMorse[m] || '').join('');

  const process = useCallback(() => {
    if (!input) return;
    try {
      setOutput(mode === 'encode' ? encodeMorse(input) : decodeMorse(input));
    } catch (e) {
      reportError(e as Error, 'MorseCodeEncoder.process');
      toast({ title: "Error", description: "Invalid input", variant: "destructive" });
    }
  }, [input, mode, toast, reportError]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(output); toast({ title: "Copied!", description: "Output copied." }); }
    catch (error) { reportError(error as Error, 'MorseCodeEncoder.copy'); }
  }, [output, toast, reportError]);

  const playAudio = useCallback(() => {
    if (!output) return;
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const morse = output;
    let time = audioCtx.currentTime;
    
    for (const char of morse) {
      if (char === '.') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 600;
        osc.start(time);
        gain.gain.exponentialRampToValueAtTime(0.00001, time + 0.1);
        time += 0.15;
      } else if (char === '-') {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.frequency.value = 600;
        osc.start(time);
        gain.gain.exponentialRampToValueAtTime(0.00001, time + 0.3);
        time += 0.35;
      } else if (char === ' ') {
        time += 0.3;
      } else if (char === '/') {
        time += 0.7;
      }
    }
  }, [output]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Morse Code Encoder/Decoder</h1><p className="text-sm text-muted-foreground">Encode and decode Morse code</p></div>
        <div className="flex gap-2"><Badge variant="outline">Encoders</Badge><Badge variant="secondary">Morse</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex gap-2"><Button variant={mode === 'encode' ? 'default' : 'outline'} onClick={() => setMode('encode')}>Encode</Button>
          <Button variant={mode === 'decode' ? 'default' : 'outline'} onClick={() => setMode('decode')}>Decode</Button></div>
        <Button onClick={process} className="gap-2"><ArrowRightLeft className="h-4 w-4" /> Process</Button>
        <Button variant="outline" size="sm" onClick={playAudio} disabled={!output} className="gap-2"><Volume2 className="h-4 w-4" /> Play</Button>
        <Button variant="outline" size="sm" onClick={() => { setInput(''); setOutput(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card><CardHeader><CardTitle>Input</CardTitle></CardHeader><CardContent><Textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter text to encode or Morse code to decode..." className="h-[200px] font-mono text-sm" /></CardContent></Card>
        <Card><CardHeader><CardTitle className="flex items-center justify-between"><span>Output</span><Button variant="outline" size="sm" onClick={copyOutput} disabled={!output} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader><CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 font-mono text-sm whitespace-pre-wrap">{output || 'Output will appear here...'}</div></ScrollArea></CardContent></Card>
      </div>
    </div>
  );
};

export default MorseCodeEncoder;