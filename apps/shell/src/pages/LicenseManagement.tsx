import React, { useState, useEffect } from 'react';
import { CreditCard, CheckCircle2, Zap, Layout, ArrowUpCircle, Activity } from 'lucide-react';
import { Button, Badge } from '@anu/ui';
import { motion } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';

interface License {
  plan: string;
  totalSeats: number;
  usedSeats: number;
}

const LicenseManagement = () => {
  const { tenantId, token } = useAuth();
  const [license, setLicense] = useState<License | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLicense = async () => {
      if (!tenantId || !token) return;
      try {
        const res = await fetch(`http://localhost:8105/api/licenses?tenantId=${tenantId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setLicense(data);
        }
      } catch (err) {
        console.error('Failed to fetch license', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLicense();
  }, [tenantId, token]);

  if (loading) return <div className="p-12 text-center text-gray-500 italic">Accessing license registry...</div>;

  const usagePercent = license ? (license.usedSeats / license.totalSeats) * 100 : 0;

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-start mb-8">
        <div>
          <h3 className="text-xl font-bold mb-1">Billing & License</h3>
          <p className="text-sm text-gray-500 font-light">Manage your subscription and seat allocation.</p>
        </div>
        <Badge 
          variant="primary"
          className="flex items-center gap-3 bg-anu-primary/10 border border-anu-primary/20 px-4 py-2 rounded-2xl shrink-0 h-auto"
        >
          <Zap size={14} className="text-anu-primary" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white">{license?.plan || 'NO PLAN'}</span>
        </Badge>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Usage Card */}
        <section className="glass-card p-10 flex flex-col justify-between overflow-hidden relative">
          <div className="relative z-10">
            <h4 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-8">Seat Allocation</h4>
            <div className="flex items-end gap-4 mb-4">
              <span className="text-6xl font-black text-white">{license?.usedSeats}</span>
              <span className="text-2xl text-gray-600 font-light mb-2">/ {license?.totalSeats} seats used</span>
            </div>
            
            <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden mb-2">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${usagePercent}%` }}
                className="h-full bg-gradient-to-r from-anu-primary to-anu-accent shadow-[0_0_15px_rgba(59,130,246,0.5)]"
              />
            </div>
            <p className="text-[10px] font-bold text-gray-500 uppercase">
              {10 - (license?.usedSeats || 0)} seats remaining in your current plan.
            </p>
          </div>
          
          <Activity size={180} className="absolute -right-12 -bottom-12 text-white/[0.02] pointer-events-none" />
        </section>

        {/* Plan Details */}
        <section className="glass-card p-10 space-y-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-gray-500 mb-4">Subscription Details</h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <CheckCircle2 size={16} className="text-emerald-500" />
                 <span className="text-sm text-gray-300">Unlimited Projects</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <CheckCircle2 size={16} className="text-emerald-500" />
                 <span className="text-sm text-gray-300">Advanced RAG Search</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                 <CheckCircle2 size={16} className="text-emerald-500" />
                 <span className="text-sm text-gray-300">SSO & SAML Auth</span>
              </div>
            </div>
          </div>
          
          <div className="pt-6 border-t border-white/5">
             <Button 
                 variant="ghost"
                 size="lg"
                 className="w-full py-4 bg-white text-[#020617] rounded-2xl font-black text-sm hover:bg-gray-200 transition-all flex items-center justify-center gap-2 h-auto"
             >
               <ArrowUpCircle size={18} />
               Upgrade to Enterprise
             </Button>
          </div>
        </section>
      </div>

      {/* Trial Counter */}
      {license?.plan.includes('TRIAL') && (
        <div className="p-8 rounded-[2rem] bg-gradient-to-r from-anu-primary/20 to-transparent border border-anu-primary/20 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-white text-lg mb-1">Your Free Trial ends in 14 days</h4>
            <p className="text-sm text-gray-400 font-light">Unlock all enterprise features by upgrading your plan today.</p>
          </div>
          <Button 
              variant="primary"
              size="lg"
              className="px-8 py-3 rounded-xl font-bold text-sm shadow-xl shadow-blue-600/20 h-auto"
          >
              Check Pricing
          </Button>
        </div>
      )}
    </div>
  );
};

export default LicenseManagement;
