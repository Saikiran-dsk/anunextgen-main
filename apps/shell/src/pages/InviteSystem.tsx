import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Send, Users, Shield, Clock, X, Check, Copy, ExternalLink, AlertCircle } from 'lucide-react';
import { Button, Input, Badge } from '@anu/ui';

const InviteSystem = () => {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('USER');
  const [inviting, setInviting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [inviteLink, setInviteLink] = useState('');

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setInviting(true);
    // Simulate API Call
    setTimeout(() => {
      const token = Math.random().toString(36).substring(2, 15);
      setInviteLink(`https://acme.anunextgen.com/accept-invite?token=${token}`);
      setInviting(false);
      setSuccess(true);
      setEmail('');
    }, 1500);
  };

  const recentInvites = [
    { email: 'sarah.j@enterprise.com', role: 'TENANT_ADMIN', status: 'Pending', sentAt: '2 hours ago' },
    { email: 'mike.ross@legal.co', role: 'USER', status: 'Accepted', sentAt: '1 day ago' },
    { email: 'harvey.specter@pearson.com', role: 'USER', status: 'Expired', sentAt: '3 days ago' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header>
        <h2 className="text-3xl font-black tracking-tight mb-2">Team Invitations</h2>
        <p className="text-gray-500 font-medium">Expand your neural collective by inviting new members to the workspace.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Invite Form */}
        <div className="lg:col-span-3">
          <section className="glass-card p-8 space-y-6 relative overflow-hidden">
            <div className="absolute -right-12 -top-12 w-32 h-32 bg-anu-primary/10 blur-3xl rounded-full" />
            
            <form onSubmit={handleInvite} className="space-y-6 relative z-10">
              <div className="space-y-4">
                <div>
                  <Input 
                      label="Work Email Address"
                      variant="ghost"
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.com" 
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-12 pr-6 outline-none focus:border-anu-primary/40 focus:bg-white/10 transition-all font-medium h-14"
                      leftAddon={<Mail className="text-gray-500" size={18} />}
                      required
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 block">Assigned Role</label>
                  <div className="grid grid-cols-2 gap-3">
                    {['USER', 'TENANT_ADMIN'].map((r) => (
                      <Button
                        key={r}
                        type="button"
                        variant="ghost"
                        size="lg"
                        onClick={() => setRole(r)}
                        className={`p-4 rounded-2xl border transition-all flex items-center justify-between group h-auto ${
                          role === r 
                            ? 'bg-anu-primary/10 border-anu-primary/30 text-white' 
                            : 'bg-white/5 border-white/5 text-gray-500 hover:border-white/10 hover:text-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                           <Shield size={16} className={role === r ? 'text-anu-primary' : 'text-gray-600'} />
                           <span className="text-xs font-bold uppercase tracking-wider">{r.replace('_', ' ')}</span>
                        </div>
                        {role === r && <Check size={14} className="text-anu-primary" />}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <Button 
                type="submit"
                variant="ghost"
                size="lg"
                disabled={inviting}
                className="w-full py-4 bg-white text-[#020617] rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-white/5 hover:bg-gray-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 h-auto"
              >
                {inviting ? (
                  <div className="w-5 h-5 border-2 border-[#020617]/20 border-t-[#020617] rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={18} />
                    Dispatch Invitation
                  </>
                )}
              </Button>
            </form>

            <AnimatePresence>
              {success && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-3"
                >
                  <div className="flex items-center gap-3 text-emerald-400">
                    <Check size={18} />
                    <p className="text-sm font-bold">Invitation sent successfully!</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input 
                      variant="ghost"
                      readOnly 
                      value={inviteLink}
                      className="flex-1 bg-black/20 border border-white/5 rounded-lg py-2 px-3 text-[10px] font-mono text-gray-400 outline-none h-9" 
                    />
                    <Button 
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        navigator.clipboard.writeText(inviteLink);
                        alert('Link copied!');
                      }}
                      className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all h-8 w-8"
                    >
                      <Copy size={14} />
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          <div className="mt-8 p-6 rounded-[2rem] bg-amber-500/[0.02] border border-amber-500/10 flex gap-4">
             <AlertCircle size={24} className="text-amber-500 shrink-0" />
             <div>
                <h4 className="text-sm font-bold text-amber-500 mb-1">Security Protocol</h4>
                <p className="text-xs text-gray-500 leading-relaxed">
                   Invitations are valid for 24 hours. Users will need to verify their email before gaining access to the workspace cluster.
                </p>
             </div>
          </div>
        </div>

        {/* Recent Invites Sidebar */}
        <div className="lg:col-span-2 space-y-6">
          <section className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-sm">Active Invitations</h3>
              <Users size={16} className="text-gray-600" />
            </div>
            
            <div className="space-y-4">
              {recentInvites.map((invite) => (
                <div key={invite.email} className="p-4 glass-panel space-y-3 group hover:border-white/10 transition-all">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <p className="text-xs font-bold truncate max-w-[140px]">{invite.email}</p>
                      <p className="text-[10px] font-black text-anu-primary uppercase tracking-widest">{invite.role}</p>
                    </div>
                    <Badge variant={
                      invite.status === 'Accepted' ? 'success' :
                      invite.status === 'Expired' ? 'error' :
                      'warning'
                    } className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border h-auto">
                      {invite.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <div className="flex items-center gap-1.5 text-[10px] text-gray-600 font-medium">
                      <Clock size={10} />
                      {invite.sentAt}
                    </div>
                    <Button 
                        variant="ghost" 
                        size="xs"
                        className="text-gray-600 hover:text-white transition-colors h-6 w-6"
                    >
                      <ExternalLink size={12} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <Button 
                variant="ghost"
                size="md"
                className="w-full py-4 mt-6 text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white transition-all border border-dashed border-white/10 hover:border-white/20 rounded-2xl h-auto"
            >
              Clean Expired Invites
            </Button>
          </section>
        </div>
      </div>
    </div>
  );
};

export default InviteSystem;
