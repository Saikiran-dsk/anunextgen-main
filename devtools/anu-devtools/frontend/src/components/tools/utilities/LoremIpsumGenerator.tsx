import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Type } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const LoremIpsumGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [count, setCount] = useState<number>(3);
  const [type, setType] = useState<string>('paragraphs');
  const [text, setText] = useState<string>('');

  const words = ['lorem','ipsum','dolor','sit','amet','consectetur','adipiscing','elit','sed','do','eiusmod','tempor','incididunt','ut','labore','et','dolore','magna','aliqua','enim','ad','minim','veniam','quis','nostrud','exercitation','ullamco','laboris','nisi','aliquip','ex','ea','commodo','consequat','duis','aute','irure','in','reprehenderit','voluptate','velit','esse','cillum','fugiat','nulla','pariatur','excepteur','sint','occaecat','cupidatat','non','proident','sunt','culpa','qui','officia','deserunt','mollit','anim','id','est','laborum'];

  const generateWord = () => {
    const len = Math.floor(Math.random() * 8) + 3;
    let word = '';
    for (let i = 0; i < len; i++) word += words[Math.floor(Math.random() * words.length)];
    return word;
  };

  const generateSentence = () => {
    const len = Math.floor(Math.random() * 10) + 5;
    let sentence = words.slice(0, 2).join(' ');
    sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
    for (let i = 0; i < len; i++) sentence += ' ' + generateWord();
    return sentence + '.';
  };

  const generateParagraph = () => {
    const len = Math.floor(Math.random() * 4) + 4;
    let para = '';
    for (let i = 0; i < len; i++) para += generateSentence() + ' ';
    return para.trim();
  };

  const generate = useCallback(() => {
    try {
      let result = '';
      if (type === 'paragraphs') {
        for (let i = 0; i < count; i++) result += (i > 0 ? '\n\n' : '') + generateParagraph();
      } else if (type === 'sentences') {
        for (let i = 0; i < count; i++) result += (i > 0 ? ' ' : '') + generateSentence();
      } else {
        for (let i = 0; i < count; i++) result += (i > 0 ? ' ' : '') + generateWord();
      }
      setText(result);
    } catch (e) { reportError(e as Error, 'LoremIpsumGenerator.generate'); }
  }, [count, type, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(text); toast({ title: "Copied!", description: "Text copied." }); }
    catch (error) { reportError(error as Error, 'LoremIpsumGenerator.copy'); }
  }, [text, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Lorem Ipsum Generator</h1><p className="text-sm text-muted-foreground">Generate placeholder text for designs</p></div>
        <div className="flex gap-2"><Badge variant="outline">Utilities</Badge><Badge variant="secondary">Lorem</Badge></div>
      </div>
      <div className="flex gap-4 items-end flex-wrap">
        <div><Label>Count</Label><Input type="number" min="1" max="100" value={count} onChange={(e) => setCount(parseInt(e.target.value))} className="w-24" /></div>
        <div><Label>Type</Label><select value={type} onChange={(e) => setType(e.target.value)} className="border rounded px-3 py-2"><option value="paragraphs">Paragraphs</option><option value="sentences">Sentences</option><option value="words">Words</option></select></div>
        <Button onClick={generate} className="gap-2"><Type className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => setText('')}><RefreshCw className="h-4 w-4" /></Button>
      </div>
      {text && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Generated Text ({text.split(/\s+/).length} words)</span><Button variant="outline" size="sm" onClick={copyValue}><Copy className="h-4 w-4" /></Button></CardTitle></CardHeader>
          <CardContent><ScrollArea className="h-[200px] w-full rounded-md border"><div className="p-4 text-sm leading-relaxed">{text}</div></ScrollArea></CardContent>
        </Card>
      )}
    </div>
  );
};

export default LoremIpsumGenerator;