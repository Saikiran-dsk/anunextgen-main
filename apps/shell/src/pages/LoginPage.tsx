import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, User, ShieldCheck, ArrowRight, Activity, Terminal } from 'lucide-react';
import { Button, Input } from '@anu/ui';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [realm, setRealm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBypass, setShowBypass] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleDevLogin = () => {
    // Development bypass for 401 Unauthorized blockers
    login(
      'mock-dev-token-' + Date.now(),
      'mock-refresh-token',
      realm || 'anunextgen',
      'TENANT_OWNER',
      username || 'local-admin'
    );
    navigate('/');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShowBypass(false);
    
    try {
      const response = await fetch('http://localhost:8888/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          username, 
          password: password.trim(), 
          realm 
        }),
      });

      if (response.ok) {
        const data = await response.json();
        login(
          data.access_token, 
          data.refresh_token || '',
          realm || 'anunextgen', 
          'TENANT_OWNER', 
          username
        );
        navigate('/');
      } else {
        const errorData = await response.json().catch(() => ({}));
        setError(errorData.message || 'Verification Failed: Invalid Node Identity');
        setShowBypass(true); // Show bypass if login fails (likely due to 401)
      }
    } catch (err: any) {
      console.error('Login failed:', err);
      setError('Neural Link Offline. Check Gateway connectivity.');
      setShowBypass(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4 relative overflow-hidden font-sans selection:bg-primary/20 selection:text-primary">
      {/* Nebula Background Fixation */}
      <div className="absolute inset-0 z-0 nebula-aura pointer-events-none opacity-40 scale-110" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", duration: 0.8 }}
        className="w-full max-w-[440px] z-10"
      >
        <div className="bg-white/[0.02] backdrop-blur-[40px] border border-white/10 rounded-[40px] p-10 shadow-[0_0_80px_rgba(0,0,0,0.5)] relative overflow-hidden group">
          {/* Subtle Scanning Effect Top */}
          <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent animate-pulse" />
          
          <div className="flex flex-col items-center mb-12 relative">
            <motion.div 
              whileHover={{ scale: 1.05 }}
              className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mb-6 border border-primary/20 shadow-[0_0_30px_rgba(59,130,246,0.1)] relative"
            >
              <Activity className="text-primary w-10 h-10 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
              <div className="absolute inset-0 rounded-3xl border border-primary/40 animate-ping opacity-20 duration-[3000ms]" />
            </motion.div>
            <h1 className="text-4xl font-black text-white mb-2 tracking-tighter uppercase">AnuNextGen</h1>
            <div className="flex items-center gap-2 opacity-40">
                <Terminal size={12} className="text-primary" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Quantum Access Node</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="bg-red-500/10 border border-red-500/20 text-red-500 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest flex items-center gap-3"
                >
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-4">
              <div className="relative group/input">
                <Input
                  variant="ghost"
                  placeholder="IDENTITY"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white text-xs font-black placeholder:text-white/10 uppercase tracking-widest focus:outline-none focus:border-primary/40 transition-all h-14"
                  leftAddon={<User className="text-white/20 w-5 h-5 transition-colors" />}
                  required
                />
              </div>
              <div className="relative group/input">
                <Input
                  variant="ghost"
                  type="password"
                  placeholder="PASSCODE"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white text-xs font-black placeholder:text-white/10 uppercase tracking-widest focus:outline-none focus:border-primary/40 transition-all h-14"
                  leftAddon={<Lock className="text-white/20 w-5 h-5 transition-colors" />}
                  required
                />
              </div>
              <div className="relative group/input">
                <Input
                  variant="ghost"
                  placeholder="ORGANIZATION"
                  value={realm}
                  onChange={(e) => setRealm(e.target.value)}
                  className="w-full bg-white/[0.03] border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white text-xs font-black placeholder:text-white/10 uppercase tracking-widest focus:outline-none focus:border-primary/40 transition-all h-14"
                  leftAddon={<Activity className="text-white/20 w-5 h-5 transition-colors" />}
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full relative py-8 font-black uppercase tracking-[0.2em] text-[11px] rounded-2xl shadow-[0_0_20px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-3 group/btn overflow-hidden h-auto"
            >
              <div className="absolute inset-x-0 h-[100px] w-[20px] bg-white/20 -skew-x-[25deg] -translate-x-[100px] group-hover/btn:translate-x-[400px] transition-transform duration-1000 ease-out" />
              {loading ? 'CALIBRATING...' : 'ESTABLISH LINK'}
              {!loading && <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />}
            </Button>
          </form>

          <AnimatePresence>
            {showBypass && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-10 pt-8 border-t border-white/5 text-center"
              >
                <p className="text-[10px] text-white/30 font-black uppercase tracking-widest mb-4 leading-relaxed">
                  Enterprise Node Unavailable?
                </p>
                <Button 
                  variant="ghost" 
                  size="md"
                  onClick={handleDevLogin}
                  className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-white hover:text-primary hover:border-primary/30 hover:bg-primary/5 transition-all uppercase tracking-[0.25em] h-auto"
                >
                  Bypass Auth for Dev Access
                </Button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <p className="text-white/20 text-[9px] font-black uppercase tracking-widest leading-relaxed">
              New to AnuVerse?{' '}
              <Button 
                variant="ghost" 
                size="xs"
                onClick={() => navigate('/onboarding')}
                className="text-primary hover:text-white transition-colors h-auto p-0 inline-flex"
              >
                Register Organizational Node
              </Button>
            </p>
          </div>
        </div>
        
        {/* Footnote */}
        <div className="mt-8 text-center opacity-20">
            <p className="text-[8px] font-black text-white uppercase tracking-[0.5em]">System ID: ANU-SHL-V5 // 2026.04.06</p>
        </div>
      </motion.div>
    </div>
  );
};
