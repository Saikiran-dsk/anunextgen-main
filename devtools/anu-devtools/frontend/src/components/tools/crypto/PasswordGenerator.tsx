import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, Key, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const PasswordGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [length, setLength] = useState<number>(16);
  const [includeUppercase, setIncludeUppercase] = useState<boolean>(true);
  const [includeLowercase, setIncludeLowercase] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [password, setPassword] = useState<string>('');
  const [strength, setStrength] = useState<number>(0);

  const generate = useCallback(() => {
    let charset = '';
    if (includeUppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeLowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
    if (includeNumbers) charset += '0123456789';
    if (includeSymbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    if (excludeAmbiguous) {
      charset = charset.replace(/[Il1O0]/g, '');
    }
    
    if (!charset) {
      toast({ title: "Error", description: "Select at least one character set", variant: "destructive" });
      return;
    }

    let result = '';
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    for (let i = 0; i < length; i++) {
      result += charset[array[i] % charset.length];
    }
    setPassword(result);
    
    // Calculate strength
    let score = 0;
    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;
    if (includeUppercase && includeLowercase) score += 1;
    if (includeNumbers) score += 1;
    if (includeSymbols) score += 1;
    setStrength(score);
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols, excludeAmbiguous, toast]);

  const copyOutput = useCallback(async () => {
    try { await navigator.clipboard.writeText(password); toast({ title: "Copied!", description: "Password copied." }); }
    catch (error) { reportError(error as Error, 'PasswordGenerator.copy'); }
  }, [password, toast, reportError]);

  const getStrengthLabel = () => {
    if (strength <= 2) return { label: 'Weak', color: 'text-red-600' };
    if (strength <= 4) return { label: 'Medium', color: 'text-yellow-600' };
    return { label: 'Strong', color: 'text-green-600' };
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Password Generator</h1><p className="text-sm text-muted-foreground">Generate secure random passwords</p></div>
        <div className="flex gap-2"><Badge variant="outline">Hash & Crypto</Badge><Badge variant="secondary">Password</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <Button onClick={generate} className="gap-2"><Key className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={() => { setPassword(''); setStrength(0); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div><Label>Length: {length}</Label><Input type="range" min="4" max="128" value={length} onChange={(e) => setLength(parseInt(e.target.value))} className="w-full" /></div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} /> Uppercase (A-Z)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={includeLowercase} onChange={(e) => setIncludeLowercase(e.target.checked)} /> Lowercase (a-z)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} /> Numbers (0-9)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} /> Symbols (!@#$...)</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} /> Exclude ambiguous (Il1O0)</label>
      </div>
      {password && (
        <Card>
          <CardHeader><CardTitle className="flex items-center justify-between"><span>Generated Password</span><div className="flex items-center gap-2">{strength <= 2 ? <AlertTriangle className="h-4 w-4 text-red-600" /> : <CheckCircle className="h-4 w-4 text-green-600" />}<span className={getStrengthLabel().color}>{getStrengthLabel().label}</span></div></CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="flex-1 p-3 bg-muted rounded font-mono text-lg break-all">{password}</div>
              <Button variant="outline" onClick={copyOutput} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default PasswordGenerator;