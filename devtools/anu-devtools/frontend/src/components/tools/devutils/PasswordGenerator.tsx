import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Copy, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const PasswordGenerator: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [password, setPassword] = useState<string>('');
  const [length, setLength] = useState<number>(16);
  const [includeUppercase, setIncludeUppercase] = useState<boolean>(true);
  const [includeLowercase, setIncludeLowercase] = useState<boolean>(true);
  const [includeNumbers, setIncludeNumbers] = useState<boolean>(true);
  const [includeSymbols, setIncludeSymbols] = useState<boolean>(true);
  const [strength, setStrength] = useState<{ score: number; label: string; color: string }>({ score: 0, label: '', color: '' });

  const generatePassword = useCallback(() => {
    let chars = '';
    if (includeUppercase) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (includeLowercase) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (includeNumbers) chars += '0123456789';
    if (includeSymbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';

    if (!chars) { setPassword(''); setStrength({ score: 0, label: 'Select at least one option', color: 'text-red-500' }); return; }

    let pwd = '';
    for (let i = 0; i < length; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setPassword(pwd);

    // Calculate strength
    let score = 0;
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (length >= 16) score++;
    if (includeUppercase && includeLowercase) score++;
    if (includeNumbers) score++;
    if (includeSymbols) score++;

    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    const colors = ['text-red-500', 'text-orange-500', 'text-yellow-500', 'text-blue-500', 'text-green-500', 'text-green-600'];
    setStrength({ score, label: labels[Math.min(score, 5)], color: colors[Math.min(score, 5)] });
  }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols]);

  const copyPassword = useCallback(async () => {
    if (!password) return;
    try { await navigator.clipboard.writeText(password); toast({ title: "Copied!", description: "Password copied." }); }
    catch (error) { reportError(error as Error, 'PasswordGenerator.copy'); }
  }, [password, toast, reportError]);

  React.useEffect(() => { generatePassword(); }, [generatePassword]);

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Password Generator</h1><p className="text-sm text-muted-foreground">Generate secure random passwords</p></div>
        <div className="flex gap-2"><Badge variant="outline">Dev Utilities</Badge><Badge variant="secondary">Password</Badge></div>
      </div>
      <div className="flex gap-2">
        <Button onClick={generatePassword} className="gap-2"><RefreshCw className="h-4 w-4" /> Generate</Button>
        <Button variant="outline" size="sm" onClick={copyPassword} disabled={!password} className="gap-2"><Copy className="h-4 w-4" /> Copy</Button>
      </div>
      <Card>
        <CardHeader><CardTitle>Generated Password</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-muted rounded-lg font-mono text-2xl text-center break-all">{password || 'Click Generate'}</div>
          <div className="flex items-center gap-2">
            <span className="text-sm">Strength:</span>
            <div className={`flex-1 h-2 bg-gray-200 rounded-full overflow-hidden`}>
              <div className={`h-full transition-all ${strength.color.replace('text-', 'bg-')}`} style={{ width: `${(strength.score / 5) * 100}%` }}></div>
            </div>
            <span className={`text-sm font-semibold ${strength.color}`}>{strength.label}</span>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Options</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Password Length: {length}</Label><Input type="range" min="4" max="128" value={length} onChange={(e) => setLength(parseInt(e.target.value))} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center space-x-2"><input type="checkbox" id="uppercase" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} /><Label htmlFor="uppercase">Uppercase (A-Z)</Label></div>
            <div className="flex items-center space-x-2"><input type="checkbox" id="lowercase" checked={includeLowercase} onChange={(e) => setIncludeLowercase(e.target.checked)} /><Label htmlFor="lowercase">Lowercase (a-z)</Label></div>
            <div className="flex items-center space-x-2"><input type="checkbox" id="numbers" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} /><Label htmlFor="numbers">Numbers (0-9)</Label></div>
            <div className="flex items-center space-x-2"><input type="checkbox" id="symbols" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} /><Label htmlFor="symbols">Symbols (!@#$...)</Label></div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PasswordGenerator;