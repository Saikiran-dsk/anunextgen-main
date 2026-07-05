import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Eye, EyeOff, RefreshCw, Shield, AlertTriangle, CheckCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useErrorBoundary } from '@/hooks/use-error-boundary';

const PasswordStrengthChecker: React.FC<{ className?: string }> = ({ className }) => {
  const { toast } = useToast();
  const { reportError } = useErrorBoundary();
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [strength, setStrength] = useState<{ score: number; label: string; color: string; checks: Record<string, boolean> } | null>(null);

  const checkStrength = useCallback(() => {
    if (!password) return;
    try {
      const checks = {
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        hasNumber: /[0-9]/.test(password),
        hasSpecial: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password),
        hasMinLength: password.length >= 8,
        hasGoodLength: password.length >= 12,
        noRepeats: !/(.)\1{2,}/.test(password),
        noCommon: !/^(password|123456|qwerty|abc123)$/i.test(password)
      };

      let score = 0;
      Object.values(checks).forEach(pass => { if (pass) score++; });

      let label = 'Very Weak';
      let color = 'text-red-600';
      if (score >= 7) { label = 'Very Strong'; color = 'text-green-600'; }
      else if (score >= 6) { label = 'Strong'; color = 'text-green-600'; }
      else if (score >= 5) { label = 'Good'; color = 'text-yellow-600'; }
      else if (score >= 3) { label = 'Fair'; color = 'text-yellow-600'; }
      else if (score >= 2) { label = 'Weak'; color = 'text-orange-600'; }

      setStrength({ score, label, color, checks });
    } catch (e) { reportError(e as Error, 'PasswordStrengthChecker.check'); }
  }, [password, reportError]);

  const getCrackTime = (pwd: string): string => {
    const charsetSize = (/[a-z]/.test(pwd) ? 26 : 0) + (/[A-Z]/.test(pwd) ? 26 : 0) + (/[0-9]/.test(pwd) ? 10 : 0) + (/[!@#$%^&*]/.test(pwd) ? 32 : 0);
    const combinations = Math.pow(charsetSize, pwd.length);
    const seconds = combinations / (1000000000 * 2); // 1 billion guesses/sec
    if (seconds < 1) return 'Instantly';
    if (seconds < 60) return `${Math.round(seconds)} seconds`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hours`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    if (seconds < 31536000000) return `${Math.round(seconds / 31536000)} years`;
    return 'Centuries+';
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Password Strength Checker</h1><p className="text-sm text-muted-foreground">Analyze password strength and security</p></div>
        <div className="flex gap-2"><Badge variant="outline">Security & Privacy</Badge><Badge variant="secondary">Password</Badge></div>
      </div>
      <div className="flex gap-4 items-end">
        <div className="flex-1 relative"><Label>Password</Label><Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter password to check..." /><Button variant="ghost" size="sm" className="absolute right-0 top-8" onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</Button></div>
        <Button onClick={checkStrength} disabled={!password} className="gap-2"><Shield className="h-4 w-4" /> Check</Button>
        <Button variant="outline" size="sm" onClick={() => { setPassword(''); setStrength(null); }} className="gap-2"><RefreshCw className="h-4 w-4" /> Clear</Button>
      </div>
      {strength && (
        <div className="space-y-4">
          <Card><CardContent className="pt-6"><div className="flex items-center justify-between"><div><div className={`text-3xl font-bold ${strength.color}`}>{strength.label}</div><div className="text-sm text-muted-foreground">Score: {strength.score}/8</div></div><div className="text-right"><div className="text-sm text-muted-foreground">Est. Crack Time</div><div className="text-xl font-semibold">{getCrackTime(password)}</div></div></div><div className="mt-4 h-2 bg-gray-200 rounded-full"><div className="h-full rounded-full transition-all" style={{ width: `${(strength.score / 8) * 100}%`, backgroundColor: strength.score >= 6 ? '#22c55e' : strength.score >= 4 ? '#eab308' : '#ef4444' }}></div></div></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-sm">Security Checks</CardTitle></CardHeader><CardContent><div className="grid grid-cols-2 gap-2">
            {Object.entries(strength.checks).map(([check, passed]) => (
              <div key={check} className="flex items-center gap-2 p-2 bg-muted rounded"><div className={passed ? 'text-green-600' : 'text-red-600'}>{passed ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}</div><span className="text-sm">{check.replace(/([A-Z])/g, ' $1').trim()}</span></div>
            ))}
          </div></CardContent></Card>
        </div>
      )}
    </div>
  );
};

export default PasswordStrengthChecker;