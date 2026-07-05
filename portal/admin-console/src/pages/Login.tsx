import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, ArrowRight, Loader2 } from 'lucide-react';

const Login = () => {
  const [isRedirecting, setIsRedirecting] = React.useState(false);

  const handleLogin = () => {
    setIsRedirecting(true);
    
    // Dynamically determine the realm
    const hostname = window.location.hostname;
    const urlParams = new URLSearchParams(window.location.search);
    let realm = urlParams.get('realm') || "anunextgen"; // Default or from query param
    
    if (hostname !== "localhost" && hostname !== "anunextgen.com" && !hostname.startsWith("admin.")) {
      // If it's a subdomain, use it as the realm
      realm = hostname.split('.')[0];
    } else if (hostname.startsWith("admin.")) {
      // Handle admin.subdomain.anunextgen.com if applicable
      const parts = hostname.split('.');
      if (parts.length > 3) realm = parts[1];
    }

    const keycloakUrl = `http://localhost:8080/realms/${realm}/protocol/openid-connect/auth`;
    const clientId = "admin-console";
    const redirectUri = encodeURIComponent(window.location.origin + "/");
    const responseType = "code";
    const scope = "openid email profile";
    
    setTimeout(() => {
      window.location.href = `${keycloakUrl}?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=${responseType}&scope=${scope}`;
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 relative overflow-hidden font-sans">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-5%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60%] h-[60%] bg-indigo-600/[0.03] blur-[150px] rounded-full" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[440px] z-10"
      >
        {/* Brand Identity */}
        <div className="text-center mb-10">
          <motion.div 
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 mb-8"
          >
            <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
            <span className="text-[10px] uppercase font-heavy tracking-[0.2em] text-white/70">AnuNextGen Control Plane</span>
          </motion.div>
          
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", damping: 15, delay: 0.3 }}
            className="w-24 h-24 bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-600 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-[0_0_50px_rgba(79,70,229,0.3)] relative group cursor-default"
          >
            <Shield className="text-white relative z-10" size={48} />
            <div className="absolute inset-0 bg-white/20 rounded-[2.5rem] scale-0 group-hover:scale-100 transition-transform duration-500" />
          </motion.div>
          
          <h1 className="text-5xl font-black text-white tracking-tighter mb-4">Admin Portal</h1>
          <p className="text-gray-400 font-medium tracking-tight">Enterprise Infrastructure & Management</p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-10 relative overflow-hidden border-white/[0.08] shadow-2xl">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/[0.02] -mr-16 -mt-16 rounded-full blur-3xl" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-10">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-indigo-400 border border-white/5">
                <Lock size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight leading-none mb-1">Authenticated Entry</h2>
                <p className="text-xs text-gray-500 font-medium">Identity verification required</p>
              </div>
            </div>

            <p className="text-gray-400 text-sm mb-10 leading-relaxed font-medium">
              Access to this system is restricted to authorized platform owners. Please use the corporate Keycloak provider to verify your credentials.
            </p>

            <button 
              onClick={handleLogin}
              disabled={isRedirecting}
              className={`w-full py-5 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all relative overflow-hidden group
                ${isRedirecting 
                  ? 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10' 
                  : 'bg-white text-black hover:bg-gray-100 active:scale-[0.98]'
                }`}
            >
              <div className="relative z-10 flex items-center gap-3">
                {isRedirecting ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Redirecting to Keycloak...
                  </>
                ) : (
                  <>
                    Secure Login via Keycloak
                    <div className="w-8 h-8 rounded-full bg-black/5 flex items-center justify-center group-hover:translate-x-1.5 transition-transform duration-300">
                      <ArrowRight size={18} />
                    </div>
                  </>
                )}
              </div>
            </button>

            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] uppercase font-black tracking-[0.2em] text-gray-600">
              <div className="w-1 h-1 rounded-full bg-gray-600" />
              Real-time Audit Active
              <div className="w-1 h-1 rounded-full bg-gray-600" />
            </div>
          </div>
        </div>

        {/* Footer info */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-10 text-center"
        >
          <p className="text-[9px] uppercase font-black tracking-[0.4em] text-gray-600/50 mb-2">
            AnuNextGen Infrastructure Group
          </p>
          <div className="h-[1px] w-8 bg-white/5 mx-auto" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Login;

