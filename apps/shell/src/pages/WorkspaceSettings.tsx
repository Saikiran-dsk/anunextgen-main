import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Settings, Users, CreditCard, Shield, Globe, Bell, Palette } from 'lucide-react';
import { Button, Input } from '@anu/ui';
import UserManagement from './UserManagement';
import LicenseManagement from './LicenseManagement';

const WorkspaceSettings = () => {
  const [activeTab, setActiveTab] = useState('General');

  const tabs = [
    { label: 'General', icon: Settings },
    { label: 'Members', icon: Users },
    { label: 'Billing', icon: CreditCard },
    { label: 'Branding', icon: Palette },
    { label: 'Domains', icon: Globe },
    { label: 'Security', icon: Shield },
    { label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto h-full flex flex-col">
      <header className="mb-12">
        <h1 className="text-5xl font-black tracking-tighter mb-4">Workspace Settings</h1>
        <p className="text-gray-400 font-light text-xl">Manage your organization's configuration and branding.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-12 flex-1 overflow-hidden">
        {/* Navigation */}
        <div className="space-y-2 overflow-y-auto no-scrollbar pb-12">
          {tabs.map(item => (
            <Button
              key={item.label}
              variant="ghost"
              size="md"
              onClick={() => setActiveTab(item.label)}
              className={cn(
                "w-full flex items-center justify-start gap-4 p-4 rounded-2xl transition-all font-medium text-sm h-auto",
                activeTab === item.label ? 'bg-anu-primary/10 text-white hover:bg-anu-primary/20' : 'text-gray-500 hover:text-white hover:bg-white/5'
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Button>
          ))}
        </div>

        {/* Content */}
        <div className="md:col-span-3 overflow-y-auto custom-scrollbar pr-4 pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'General' && (
                <div className="space-y-8">
                  <section className="glass-card p-10">
                    <h3 className="text-xl font-bold mb-8">Workspace Profile</h3>
                    <div className="space-y-6">
                      <div className="flex items-center gap-8">
                        <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-anu-primary to-anu-accent p-[2px]">
                           <div className="w-full h-full bg-[#020617] rounded-[22px] flex items-center justify-center font-black text-4xl">A</div>
                        </div>
                        <div>
                           <Button 
                               variant="ghost"
                               className="px-6 py-2 bg-white text-[#020617] rounded-xl font-bold text-sm mb-2 hover:bg-gray-100 h-auto"
                           >
                               Change Logo
                           </Button>
                           <p className="text-xs text-gray-500">Recommended size: 512x512px. Max 2MB.</p>
                        </div>
                      </div>

                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input 
                            label="Workspace Name"
                            defaultValue="Acme Corp"
                            variant="ghost"
                            className="w-full bg-white/5 border border-white/5 rounded-xl p-4 transition-all font-medium text-white h-14"
                        />
                        <Input 
                            label="Workspace URL"
                            defaultValue="acme"
                            variant="ghost"
                            className="bg-white/5 border border-white/5 rounded-l-xl p-4 transition-all font-medium text-white h-14"
                            rightAddon={<span className="text-gray-500 whitespace-nowrap">.anunextgen.com</span>}
                        />
                      </div>

                      <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Description</label>
                        <textarea rows={4} className="w-full bg-white/5 border border-white/5 rounded-xl p-4 outline-none focus:border-anu-primary/50 transition-all font-medium text-white" />
                      </div>

                      <div className="pt-6 border-t border-white/5 flex justify-end">
                         <Button 
                             variant="primary"
                             size="lg"
                             className="px-8 py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20 h-auto"
                         >
                             Save Changes
                         </Button>
                      </div>
                    </div>
                  </section>

                  <section className="p-10 rounded-[2.5rem] border border-red-500/20 bg-red-500/[0.02]">
                     <h3 className="text-xl font-bold mb-2 text-red-400">Danger Zone</h3>
                     <p className="text-gray-500 text-sm mb-6 leading-relaxed">
                       Permanently delete your workspace and all associated data. This action is irreversible.
                     </p>
                     <Button 
                         variant="ghost"
                         size="lg"
                         className="px-6 py-3 border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white rounded-xl font-bold transition-all text-sm h-auto"
                     >
                       Delete Workspace
                     </Button>
                  </section>
                </div>
              )}

              {activeTab === 'Members' && <UserManagement />}
              {activeTab === 'Billing' && <LicenseManagement />}
              
              {['Branding', 'Domains', 'Security', 'Notifications'].includes(activeTab) && (
                <div className="glass-card p-20 text-center flex flex-col items-center justify-center">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
                    <Settings className="text-gray-600 animate-spin-slow" size={32} />
                  </div>
                  <h3 className="text-2xl font-black mb-2 tracking-tight">{activeTab} Module coming soon</h3>
                  <p className="text-gray-500 max-w-md mx-auto leading-relaxed">
                    Our platform engineers are currently synchronizing the {activeTab.toLowerCase()} configuration layer.
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceSettings;
