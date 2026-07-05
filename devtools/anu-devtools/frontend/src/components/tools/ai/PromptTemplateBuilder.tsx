import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Plus, Trash2, Wand2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const PromptTemplateBuilder: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [template, setTemplate] = useState<string>('');
  const [variables, setVariables] = useState<{ name: string; value: string }[]>([{ name: '', value: '' }]);
  const [result, setResult] = useState<string>('');

  const addVariable = useCallback(() => {
    setVariables([...variables, { name: '', value: '' }]);
  }, [variables]);

  const removeVariable = useCallback((index: number) => {
    setVariables(variables.filter((_, i) => i !== index));
  }, [variables]);

  const updateVariable = useCallback((index: number, field: 'name' | 'value', value: string) => {
    const newVars = [...variables];
    newVars[index][field] = value;
    setVariables(newVars);
  }, [variables]);

  const build = useCallback(() => {
    if (!template) {
      toast({ title: "Error", description: "Enter a template", variant: "destructive" });
      return;
    }
    try {
      let result = template;
      variables.forEach(v => {
        if (v.name.trim()) {
          result = result.replace(new RegExp(`\\{\\{${v.name}\\}\\}`, 'g'), v.value);
        }
      });
      setResult(result);
    } catch (e) { reportError(e as Error, 'PromptTemplateBuilder.build'); }
  }, [template, variables, toast, reportError]);

  const copyValue = useCallback(async () => {
    try { await navigator.clipboard.writeText(result); toast({ title: "Copied!", description: "Prompt copied." }); }
    catch (error) { reportError(error as Error, 'PromptTemplateBuilder.copy'); }
  }, [result, toast, reportError]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Prompt Template Builder</h1><p className="text-sm text-muted-foreground">Build AI prompts with variable substitution</p></div>
        <div className="flex gap-2"><Badge variant="outline">AI & ML</Badge><Badge variant="secondary">Prompt</Badge></div>
      </div>
      <div className="space-y-4">
        <div><Label>Template (use {'{{variable}}'} for placeholders)</Label><Textarea value={template} onChange={(e) => setTemplate(e.target.value)} placeholder="You are a {'{{role}}'}. Write a {'{{type}}'} about {'{{topic}}'}." className="h-[120px]" /></div>
        <div className="space-y-2">
          <div className="flex items-center justify-between"><Label>Variables</Label><Button variant="outline" size="sm" onClick={addVariable} className="gap-2"><Plus className="h-3 w-3" /> Add</Button></div>
          {variables.map((v, i) => (
            <div key={i} className="flex gap-2 items-center">
              <Input value={v.name} onChange={(e) => updateVariable(i, 'name', e.target.value)} placeholder="variable name" className="flex-1" />
              <span className="text-muted-foreground">=</span>
              <Input value={v.value} onChange={(e) => updateVariable(i, 'value', e.target.value)} placeholder="value" className="flex-1" />
              {variables.length > 1 && <Button variant="outline" size="sm" onClick={() => removeVariable(i)}><Trash2 className="h-4 w-4" /></Button>}
            </div>
          ))}
        </div>
        <div className="flex gap-4">
          <Button onClick={build} disabled={!template} className="gap-2"><Wand2 className="h-4 w-4" /> Build Prompt</Button>
          <Button variant="outline" size="sm" onClick={() => { setTemplate(''); setVariables([{ name: '', value: '' }]); setResult(''); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
        </div>
      </div>
      {result && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Built Prompt</span><Button variant="outline" size="sm" onClick={copyValue} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button></CardTitle></CardHeader>
          <CardContent><div className="p-4 bg-muted rounded font-mono text-sm whitespace-pre-wrap">{result}</div></CardContent>
        </Card>
      )}
    </div>
  );
};

export default PromptTemplateBuilder;