import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, Building2, User, Lock, Globe, AlertCircle, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const Signup = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    loginEmail: '',
    password: '',
    organisationName: '',
    subdomain: '',
    plan: 'TRIAL'
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [regResponse, setRegResponse] = useState<any>(null);

  const handleSubmit = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setLoading(true);
    setApiError(null);
    try {
      const response = await axios.post('http://localhost:8888/api/public/tenant/register', {
        firstName: formData.firstName,
        lastName: formData.lastName,
        loginEmail: formData.loginEmail,
        password: formData.password,
        organisationName: formData.organisationName,
        subdomain: formData.subdomain,
        plan: formData.plan
      });

      console.log('Signup successful:', response.data);
      setRegResponse(response.data);
      setSuccess(true);
    } catch (err: any) {
      console.error(err);
      setApiError(err?.response?.data?.message || err?.message || 'Failed to provision workspace.');
    } finally {
      setLoading(false);
    }
  };

  // Futuristic Input Variants
  const inputClasses = "w-full bg-white/5 backdrop-blur-md border border-white/10 rounded-xl py-3.5 pl-11 pr-4 text-white outline-none focus:border-cyan-500/50 focus:ring-4 focus:ring-cyan-500/10 transition-all placeholder:text-gray-500 text-sm";
  const labelClasses = "text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5 block ml-1";
  
  // Neon Gradient Text
  const neonGradientText = "text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500";

  return (
    <div className="pt-24 pb-16 min-h-screen flex items-center justify-center relative overflow-hidden bg-[#020617]">
      {/* Immersive Deep Space / Neon Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />
      
      {/* Glowing Orbs */}
      <div className="absolute top-[10%] left-[-5%] w-[600px] h-[600px] bg-cyan-600/10 blur-[120px] rounded-full animate-subtle-float pointer-events-none" />
      <div className="absolute bottom-[10%] right-[-5%] w-[500px] h-[500px] bg-blue-700/15 blur-[120px] rounded-full animate-subtle-float pointer-events-none" style={{ animationDelay: '-4s' }} />

      <div className="w-full max-w-5xl px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {/* Glassmorphism Card */}
          <div className="relative group">
            {/* Ambient Card Glow */}
            <div className="absolute -inset-0.5 bg-gradient-to-br from-cyan-500/20 to-blue-600/20 rounded-[1.6rem] blur opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 pointer-events-none"></div>
            
            <div className="relative p-8 md:p-12 bg-[#0B1021]/80 backdrop-blur-2xl rounded-[1.5rem] border border-white/10 shadow-2xl">
              
              {/* API Error Banner */}
              <AnimatePresence>
                {apiError && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -10, height: 0 }}
                    className="overflow-hidden mb-6"
                  >
                    <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-3xl mx-auto">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <p>{apiError}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {success ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4 }}
                  className="text-center py-10 space-y-8 max-w-2xl mx-auto"
                >
                  <div className="relative w-28 h-28 mx-auto">
                    <div className="absolute inset-0 bg-green-500/20 blur-xl rounded-full animate-pulse" />
                    <div className="relative w-full h-full bg-green-500/10 border border-green-500/30 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="text-green-400 w-14 h-14" />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <h2 className={`text-4xl font-bold ${neonGradientText} tracking-tight`}>Workspace Initialized</h2>
                    <p className="text-gray-400 text-base leading-relaxed max-w-md mx-auto">
                      Quantum processing complete. 
                    </p>
                  </div>

                  <div className="p-6 bg-white/5 rounded-2xl border border-white/10 text-left space-y-4">
                     <p className="text-sm text-gray-400 flex justify-between items-center">
                       <span>Admin Email:</span>
                       <span className="text-white font-medium bg-black/20 px-3 py-1.5 rounded-lg">{regResponse?.loginEmail || formData.loginEmail}</span>
                     </p>
                     <p className="text-sm text-gray-400 flex justify-between items-center">
                       <span>Workspace URL:</span>
                       <span className="text-cyan-400 font-medium bg-cyan-950/30 px-3 py-1.5 rounded-lg border border-cyan-900/50">
                         {regResponse?.orgSlug || formData.subdomain}.anunextgen.com
                       </span>
                     </p>
                  </div>

                  <p className="text-sm text-gray-500 mt-6">
                    Check your inbox to verify your identity and activate the master node.
                  </p>

                  <button 
                    onClick={() => {
                      const subdomain = regResponse?.orgSlug || formData.subdomain;
                      // Redirect to Shell App login page (port 5000)
                      window.location.href = `http://localhost:5000/login?realm=${subdomain}`;
                    }}
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 rounded-xl font-bold tracking-wide transition-all text-sm text-white shadow-[0_0_20px_rgba(6,182,212,0.3)] mb-4"
                  >
                    Go to Workspace Console
                  </button>

                  <button 
                    onClick={() => window.location.href = '/'}
                    className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl font-bold tracking-wide transition-all text-sm text-gray-300"
                  >
                    Return to Nexus
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="relative z-10 space-y-12">
                  <div className="space-y-3 text-center mb-10">
                    <h2 className={`text-4xl md:text-5xl font-extrabold ${neonGradientText} tracking-tight drop-shadow-lg`}>Initialize Workspace</h2>
                    <p className="text-gray-400 text-sm md:text-base max-w-xl mx-auto">Define your enterprise grid sector. Provide your organizational details to begin synchronizing with the Nexus network.</p>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left Column: Details */}
                    <div className="space-y-10">
                      {/* Section 1: Workspace Details */}
                      <div className="space-y-5">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3 border-b border-white/10 pb-3">
                          <Building2 className="text-cyan-400" size={24} />
                          Sector Definition
                        </h3>
                        <div className="space-y-5">
                          <div className="group">
                            <label className={labelClasses}>Organization Identifier</label>
                            <div className="relative">
                              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors duration-300" size={18} />
                              <input 
                                type="text" 
                                value={formData.organisationName}
                                onChange={e => setFormData({...formData, organisationName: e.target.value})}
                                className={inputClasses}
                                placeholder="e.g. Cyberdyne Systems"
                                required
                              />
                            </div>
                          </div>

                          <div className="group">
                            <label className={labelClasses}>Grid Subdomain</label>
                            <div className="relative flex items-center">
                              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors duration-300" size={18} />
                              <input 
                                type="text" 
                                value={formData.subdomain}
                                onChange={e => setFormData({...formData, subdomain: e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-')})}
                                className={inputClasses + " pr-36"}
                                placeholder="cyberdyne"
                                required
                                minLength={3}
                                maxLength={20}
                              />
                              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-xs font-medium bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 pointer-events-none hidden sm:block">
                                .anunextgen.com
                              </div>
                            </div>
                            <p className="mt-2 text-[11px] text-gray-500 px-1 font-medium">Your unique access node (3-20 chars).</p>
                          </div>
                        </div>
                      </div>

                      {/* Section 2: Admin Details */}
                      <div className="space-y-5">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3 border-b border-white/10 pb-3">
                          <User className="text-cyan-400" size={24} />
                          Admin Identity
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="group">
                            <label className={labelClasses}>Given Name</label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" size={16} />
                              <input 
                                type="text" 
                                value={formData.firstName} 
                                onChange={e => setFormData({...formData, firstName: e.target.value})} 
                                className={`${inputClasses} pl-10`} 
                                placeholder="Alan" 
                                required
                              />
                            </div>
                          </div>
                          <div className="group">
                            <label className={labelClasses}>Surname</label>
                            <input 
                              type="text" 
                              value={formData.lastName} 
                              onChange={e => setFormData({...formData, lastName: e.target.value})} 
                              className={`${inputClasses} pl-4`} 
                              placeholder="Turing" 
                              required
                            />
                          </div>

                          <div className="group md:col-span-2">
                            <label className={labelClasses}>Comm Link (Email)</label>
                            <div className="relative">
                              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                              <input 
                                type="email" 
                                value={formData.loginEmail} 
                                onChange={e => setFormData({...formData, loginEmail: e.target.value})} 
                                className={inputClasses} 
                                placeholder="alan@cyberdyne.com" 
                                required
                              />
                            </div>
                          </div>

                          <div className="group md:col-span-2">
                            <label className={labelClasses}>Security Key</label>
                            <div className="relative">
                              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                              <input 
                                type="password" 
                                value={formData.password} 
                                onChange={e => setFormData({...formData, password: e.target.value})} 
                                className={inputClasses} 
                                placeholder="••••••••" 
                                required
                                minLength={8}
                              />
                            </div>
                            {formData.password && formData.password.length < 8 && (
                               <p className="text-[10px] text-red-400 mt-2 font-medium px-1 animate-pulse">Security key must be at least 8 cycles.</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Right Column: Plans & Submit */}
                    <div className="space-y-10 flex flex-col justify-between">
                      {/* Section 3: Plan */}
                      <div className="space-y-5">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3 border-b border-white/10 pb-3">
                          <Rocket className="text-cyan-400" size={24} />
                          System Capacity
                        </h3>
                        <div className="grid grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-4">
                          {[
                            { id: 'TRIAL', name: 'Trial', price: 'Free', info: '14 days access', glow: 'hover:shadow-[0_0_15px_rgba(255,255,255,0.1)]' },
                            { id: 'STARTER', name: 'Starter', price: '$29', info: 'Up to 10 users', glow: 'hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]' },
                            { id: 'PREMIUM', name: 'Premium', price: '$99', info: 'Up to 50 users', glow: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.3)]' },
                            { id: 'ENTERPRISE', name: 'Enterprise', price: '$299', info: 'Unlimited users', glow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.3)]' },
                            { id: 'CUSTOM', name: 'Custom', price: 'Contact Us', info: 'Tailored limits', glow: 'hover:shadow-[0_0_20px_rgba(236,72,153,0.3)]', colSpan: 'col-span-2' }
                          ].map(plan => (
                            <div 
                              key={plan.id}
                              onClick={() => setFormData({...formData, plan: plan.id})}
                              className={`relative p-4 rounded-xl border cursor-pointer transition-all duration-300 flex flex-col items-center justify-center text-center overflow-hidden group ${plan.colSpan ? plan.colSpan : ''} ${plan.glow} ${formData.plan === plan.id ? 'bg-cyan-500/10 border-cyan-400/50 shadow-[0_0_20px_rgba(6,182,212,0.15)] transform scale-[1.02] ring-2 ring-cyan-500/50 ring-offset-2 ring-offset-[#0B1021]' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                            >
                              {/* Background highlight on select */}
                              {formData.plan === plan.id && (
                                <motion.div layoutId="planSelectBg" className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-transparent -z-10" />
                              )}

                              <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center mb-2 transition-colors ${formData.plan === plan.id ? 'border-cyan-400' : 'border-gray-600'}`}>
                                {formData.plan === plan.id && (
                                  <motion.div initial={{scale:0}} animate={{scale:1}} className="w-2 h-2 bg-cyan-400 rounded-full shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
                                )}
                              </div>
                              
                              <h4 className="font-bold text-white tracking-wide mb-1 text-sm">{plan.name}</h4>
                              <span className={`text-xl font-black mb-1 ${formData.plan === plan.id ? 'text-cyan-400' : 'text-gray-300'}`}>{plan.price}</span>
                              <p className="text-[9px] text-gray-400 uppercase font-bold tracking-widest">{plan.info}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="pt-6 border-t border-white/10 mt-auto">
                        <button 
                          type="submit"
                          disabled={loading || !formData.organisationName || formData.subdomain.length < 3 || !formData.firstName || !formData.loginEmail || formData.password.length < 8}
                          className={`w-full py-5 flex items-center justify-center gap-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl font-bold tracking-widest uppercase transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed ${!loading && 'shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]'}`}
                        >
                          {loading ? (
                            <div className="flex items-center gap-3">
                              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              <span>Provisioning Protocol...</span>
                            </div>
                          ) : (
                            <>
                              Execute Genesis <Rocket size={20} className="text-cyan-100" />
                            </>
                          )}
                        </button>
                        <p className="text-center text-xs text-gray-500 mt-4 leading-relaxed">
                          By executing genesis, you agree to our interstellar <a href="#" className="text-cyan-500 hover:underline">Terms of Service</a> and <a href="#" className="text-cyan-500 hover:underline">Privacy Policy</a>.
                        </p>
                      </div>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </motion.div>
        
        <p className="text-center mt-12 text-gray-600 text-[10px] font-bold tracking-[0.25em] relative z-10 flex items-center justify-center gap-3 pb-8">
          <span className="flex-1 max-w-[100px] h-px bg-gradient-to-r from-transparent to-gray-600"></span>
          POWERED BY <span className="text-gray-300 glow-text">ANUNEXTGEN ENTERPRISE SUITE</span>
          <span className="flex-1 max-w-[100px] h-px bg-gradient-to-l from-transparent to-gray-600"></span>
        </p>
      </div>
    </div>
  );
};

export default Signup;