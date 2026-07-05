import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { LogIn, ArrowLeft, Mail, Lock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_BASE = 'http://localhost:8888';
  const SHELL_APP_URL = 'http://localhost:5000';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await axios.post(`${API_BASE}/api/auth/login`, {
        username,
        password,
        // no realm = defaults to 'anunextgen' (platform realm) in AuthController
      });
      const { access_token, refresh_token } = response.data;
      localStorage.setItem('access_token', access_token);
      if (refresh_token) localStorage.setItem('refresh_token', refresh_token);
      // Redirect to shell / workspace app
      window.location.href = SHELL_APP_URL;
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Login failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSSOLogin = () => {
    // OAuth2 Authorization Code flow — after Keycloak login, user lands on the shell app
    const keycloakUrl = `http://localhost:8080/realms/anunextgen/protocol/openid-connect/auth`;
    const params = new URLSearchParams({
      client_id: 'mfe-shell',
      redirect_uri: SHELL_APP_URL,
      response_type: 'code',
      scope: 'openid email profile',
    });
    window.location.href = `${keycloakUrl}?${params.toString()}`;
  };

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-gray-500 text-sm";

  return (
    <div className="pt-24 pb-16 min-h-screen flex items-center justify-center relative overflow-hidden bg-[#020617]">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/5 blur-[120px] rounded-full animate-subtle-float" />
      
      <div className="w-full max-w-md px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-1 shadow-2xl"
        >
          <div className="p-10 bg-slate-900/40 rounded-[1.4rem] space-y-8">
            <div className="space-y-2 text-center">
              <h2 className="text-3xl font-bold premium-gradient-text tracking-tight">Welcome Back</h2>
              <p className="text-gray-400 text-sm">Sign in to your AnuNextGen workspace.</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>{error}</p>
              </motion.div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={17} />
                <input
                  type="email"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className={inputClass}
                  placeholder="admin@anunextgen.com"
                  required
                />
              </div>

              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-blue-400 transition-colors" size={17} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className={inputClass}
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full primary-button py-4 flex items-center justify-center gap-3 group disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Sign In <LogIn size={20} className="group-hover:translate-x-1 transition-transform" /></>
                )}
              </button>
            </form>

            <div className="relative flex items-center gap-3">
              <div className="flex-1 h-px bg-white/5" />
              <span className="text-gray-600 text-xs">or</span>
              <div className="flex-1 h-px bg-white/5" />
            </div>

            <button
              onClick={handleSSOLogin}
              className="w-full py-3.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-gray-300 hover:text-white transition-all"
            >
              Continue with Keycloak SSO
            </button>

            <div className="pt-4 border-t border-white/5">
              <Link to="/signup" className="text-sm text-gray-500 hover:text-blue-400 transition-colors flex items-center justify-center gap-2">
                Don't have a workspace? Create one
              </Link>
            </div>
          </div>
        </motion.div>
        
        <Link to="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-300 transition-colors mt-8 text-sm">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default Login;
