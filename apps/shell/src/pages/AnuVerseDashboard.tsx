import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  Users, 
  Server, 
  Cpu, 
  Zap, 
  Globe, 
  Layout, 
  ShieldCheck, 
  TrendingUp, 
  Clock,
  ChevronRight,
  MoreVertical,
  Layers,
  Search
} from 'lucide-react';
import { Button, Input, Badge } from '@anu/ui';

const AnuNextGenDashboard = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const stats = [
    { label: 'Total Tenants', value: '1,284', change: '+12%', icon: Globe, color: 'blue' },
    { label: 'Active Agents', value: '42,901', change: '+8%', icon: Cpu, color: 'purple' },
    { label: 'API Queries', value: '2.4M', change: '+24%', icon: Zap, color: 'amber' },
    { label: 'System Health', value: '99.9%', change: 'Stable', icon: Activity, color: 'emerald' },
  ];

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-6">
        <div className="relative">
          <div className="w-24 h-24 rounded-full border-4 border-white/5 border-t-anu-primary animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
             <Layers size={32} className="text-anu-primary animate-pulse" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-black tracking-tighter neon-blue uppercase">Initializing AnuNextGen</h2>
          <p className="text-gray-500 font-light text-sm italic">Synchronizing neural neural nodes across 12 clusters...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-2">
            <Badge 
              variant="primary"
              className="px-2 py-0.5 rounded-full bg-anu-primary/20 text-anu-primary text-[10px] font-bold tracking-widest uppercase border border-anu-primary/30 glow-blue h-auto"
            >
              Platform Live
            </Badge>
            <span className="text-gray-600 text-[10px] font-bold tracking-widest uppercase">System v4.2.0</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter">AnuNextGen <span className="text-transparent bg-clip-text bg-gradient-to-r from-anu-primary to-anu-accent">Control Plane</span></h1>
          <p className="text-gray-500 font-light text-lg">Platform-wide orchestration, tenant health, and AI utility metrics.</p>
        </div>
        <div className="flex items-center gap-4">
           <div className="relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-anu-primary transition-all z-10" size={18} />
              <Input 
                variant="ghost"
                type="text" 
                placeholder="Search cluster, tenant, or agent..." 
                className="bg-white/5 border border-white/5 rounded-2xl py-3 pl-12 pr-6 outline-none focus:border-anu-primary/40 focus:bg-white/10 transition-all min-w-[300px] text-sm font-medium h-12" 
              />
           </div>
           <Button 
                variant="ghost" 
                size="sm"
                className="p-3 glass-card hover:bg-white/10 text-gray-400 hover:text-white h-12 w-12"
           >
              <ShieldCheck size={20} />
           </Button>
        </div>
      </header>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`glass-card p-6 relative overflow-hidden group hover:scale-[1.02] transition-all`}
          >
            <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br transition-all duration-500 opacity-10 group-hover:opacity-20 blur-2xl ${
              stat.color === 'blue' ? 'from-blue-500 to-indigo-600' : 
              stat.color === 'purple' ? 'from-purple-500 to-pink-600' :
              stat.color === 'amber' ? 'from-amber-500 to-orange-600' : 'from-emerald-500 to-teal-600'
            }`} />
            
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-2xl bg-white/5 border border-white/10 ${
                stat.color === 'blue' ? 'text-blue-400' : 
                stat.color === 'purple' ? 'text-purple-400' :
                stat.color === 'amber' ? 'text-amber-400' : 'text-emerald-400'
              }`}>
                <stat.icon size={22} />
              </div>
              <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-full">
                <TrendingUp size={10} />
                {stat.change}
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">{stat.label}</p>
              <p className="text-3xl font-black tracking-tight">{stat.value}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Areas */}
        <div className="lg:col-span-2 space-y-8">
          <section className="glass-card p-1 rounded-[2.5rem] bg-gradient-to-br from-white/10 to-transparent">
             <div className="bg-[#020617]/40 backdrop-blur-3xl rounded-[2.4rem] p-8 space-y-8">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-4">
                      <div className="p-3 glass-panel text-anu-primary">
                         <Layout size={20} />
                      </div>
                      <div>
                         <h3 className="font-bold text-xl">Active Clusters</h3>
                         <p className="text-xs text-gray-500 font-medium tracking-wide">REAL-TIME TELEMETRY DATA</p>
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      <Button 
                          variant="ghost" 
                          size="sm"
                          className="px-4 py-1.5 rounded-xl bg-white/5 text-xs font-bold text-gray-400 hover:text-white transition-all underline decoration-anu-primary/40 underline-offset-4 h-auto"
                      >
                          Live View
                      </Button>
                      <MoreVertical size={18} className="text-gray-600 cursor-pointer" />
                   </div>
                </div>

                <div className="space-y-4">
                   {[
                     { name: 'Alpha-Neural-Node-1', status: 'Online', load: 42, latency: '4ms' },
                     { name: 'Beta-Neural-Node-4', status: 'Online', load: 18, latency: '12ms' },
                     { name: 'Gamma-Nexus-Prime', status: 'Maintenance', load: 0, latency: '--' },
                     { name: 'Delta-Core-Stream', status: 'Online', load: 89, latency: '24ms' },
                   ].map((node) => (
                     <div key={node.name} className="flex items-center justify-between p-4 glass-panel group hover:bg-white/[0.05] transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                           <div className={`w-2 h-10 rounded-full ${node.status === 'Online' ? 'bg-emerald-500 glow-emerald' : 'bg-amber-500 underline underline-offset-4'}`} />
                           <div>
                              <p className="font-bold text-sm tracking-tight">{node.name}</p>
                              <div className="flex items-center gap-3 mt-1">
                                 <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase">
                                    <Clock size={10} /> {node.latency}
                                 </div>
                                 <div className="flex items-center gap-1 text-[10px] text-gray-500 font-bold uppercase">
                                    <Zap size={10} /> {node.status}
                                 </div>
                              </div>
                           </div>
                        </div>
                        <div className="flex items-center gap-6">
                           <div className="text-right">
                              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Load Intensity</p>
                              <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                 <motion.div 
                                   initial={{ width: 0 }}
                                   animate={{ width: `${node.load}%` }}
                                   className={`h-full ${node.load > 80 ? 'bg-red-500' : 'bg-anu-primary'}`} 
                                 />
                              </div>
                           </div>
                           <ChevronRight size={18} className="text-gray-600 group-hover:text-white transition-all" />
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </section>
        </div>

        {/* Sidebar Analytics */}
        <div className="space-y-8">
           <section className="glass-card p-8 flex flex-col gap-6 gradient-border">
              <div className="flex items-center justify-between">
                 <h3 className="font-bold">Recent Events</h3>
                 <span className="text-[10px] font-black text-anu-primary uppercase tracking-[0.2em]">Security Feed</span>
              </div>
              <div className="space-y-6">
                 {[1, 2, 3].map((_, i) => (
                   <div key={i} className="flex gap-4 relative">
                      {i !== 2 && <div className="absolute left-1.5 top-6 bottom-[-24px] w-px bg-white/5" />}
                      <div className="w-3 h-3 rounded-full bg-anu-primary border-4 border-white/5 mt-1 z-10" />
                      <div>
                         <p className="text-xs font-bold leading-tight underline underline-offset-4 decoration-white/10 mb-1">New Tenant Provisioned</p>
                         <p className="text-[10px] text-gray-500 mb-2 italic">Workspace [quantum-tech] initialized successfully on cluster Alpha.</p>
                         <span className="text-[10px] text-gray-600 font-medium">Just now</span>
                      </div>
                   </div>
                 ))}
              </div>
              <Button 
                  variant="ghost"
                  size="lg"
                  className="w-full py-4 text-xs font-black uppercase tracking-widest text-[#020617] bg-white rounded-2xl hover:bg-gray-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] h-auto"
              >
                  View Audit Logs
              </Button>
           </section>

           <section className="p-8 rounded-[2.5rem] bg-gradient-to-br from-anu-primary/10 to-anu-accent/10 border border-white/5 relative overflow-hidden">
              <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-anu-primary/20 blur-3xl rounded-full" />
              <div className="relative z-10 space-y-4">
                 <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-[#020617] mb-4">
                    <Server size={24} />
                 </div>
                 <h4 className="text-xl font-black leading-tight">Infrastructure Optimization Available</h4>
                 <p className="text-xs text-gray-400 leading-relaxed font-medium">We've detected 3 clusters running under low load. We recommend scaling down to save costs by 18%.</p>
                 <Button 
                     variant="ghost"
                     size="sm"
                     className="flex items-center gap-2 text-xs font-bold text-anu-primary hover:text-white transition-all group pt-2 uppercase tracking-widest h-auto px-0 bg-transparent border-none"
                 >
                    Run Optimizer <ChevronRight size={14} className="group-hover:translate-x-1 transition-all" />
                 </Button>
              </div>
           </section>
        </div>
      </div>
    </div>
  );
};

export default AnuNextGenDashboard;
