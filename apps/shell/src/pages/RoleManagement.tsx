import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Edit3, Trash2, Plus, Info, Check, ChevronRight } from 'lucide-react';
import { Button } from '@anu/ui';

const RoleManagement = () => {
  const [activeRole, setActiveRole] = useState('TENANT_ADMIN');

  const permissions = [
    { key: 'tenant.manage_users', label: 'Manage Users', desc: 'Create, edit, and delete workspace members.' },
    { key: 'tenant.manage_roles', label: 'Manage Roles', desc: 'Create and assign custom roles.' },
    { key: 'tenant.view_dashboard', label: 'View Dashboard', desc: 'Access the main workspace analytics.' },
    { key: 'tenant.manage_billing', label: 'Manage Billing', desc: 'View invoices and change subscription plans.' },
    { key: 'tenant.view_audit_logs', label: 'View Audit Logs', desc: 'Access workspace activity and security logs.' },
  ];

  const roles = [
    { id: 'TENANT_OWNER', label: 'Tenant Owner', desc: 'Full control over the workspace.' },
    { id: 'TENANT_ADMIN', label: 'Tenant Admin', desc: 'Can manage users and settings.' },
    { id: 'USER', label: 'Standard User', desc: 'Can use workspace features.' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-black tracking-tight mb-2">Role Management</h2>
          <p className="text-gray-500 font-medium">Configure granular permissions and workspace access levels.</p>
        </div>
        <Button 
          variant="primary"
          size="md"
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-blue-500/20 hover:brightness-110 transition-all h-auto"
        >
          <Plus size={18} />
          Create Custom Role
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Roles List */}
        <div className="space-y-3">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest pl-2 mb-2">Workspace Roles</p>
          {roles.map((role) => (
            <Button
              key={role.id}
              variant="ghost"
              size="lg"
              onClick={() => setActiveRole(role.id)}
              className={`w-full text-left p-4 rounded-2xl border transition-all relative group h-auto items-start justify-start flex-col ${
                activeRole === role.id 
                  ? 'bg-anu-primary/10 border-anu-primary/30' 
                  : 'bg-white/5 border-white/5 hover:border-white/10'
              }`}
            >
              <div className="flex items-start justify-between mb-1 w-full">
                <span className={`text-sm font-bold ${activeRole === role.id ? 'text-white' : 'text-gray-400'}`}>{role.label}</span>
                <Shield size={14} className={activeRole === role.id ? 'text-anu-primary' : 'text-gray-600'} />
              </div>
              <p className="text-[10px] text-gray-500 font-medium leading-relaxed">{role.desc}</p>
              {activeRole === role.id && (
                <motion.div layoutId="role-indicator" className="absolute left-0 top-4 bottom-4 w-1 bg-anu-primary rounded-r-full" />
              )}
            </Button>
          ))}
        </div>

        {/* Permission Matrix */}
        <div className="lg:col-span-3 space-y-6">
          <section className="glass-card overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg">Permission Matrix</h3>
                <p className="text-xs text-gray-500">Defining capabilities for <span className="text-anu-primary font-bold">{activeRole}</span></p>
              </div>
              <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-anu-primary" />
                    ENABLED
                 </div>
                 <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400">
                    <div className="w-2 h-2 rounded-full bg-white/10 border border-white/20" />
                    DISABLED
                 </div>
              </div>
            </div>

            <div className="divide-y divide-white/5">
              {permissions.map((perm) => (
                <div key={perm.key} className="p-6 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                  <div className="flex items-start gap-4">
                    <div className={`mt-1 p-2 rounded-lg bg-white/5 border border-white/10 ${activeRole === 'TENANT_OWNER' ? 'text-anu-primary' : 'text-gray-500'}`}>
                       <Lock size={14} />
                    </div>
                    <div>
                      <p className="font-bold text-sm mb-1">{perm.label}</p>
                      <p className="text-xs text-gray-500 leading-relaxed font-medium">{perm.desc}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                     <Button 
                       variant="ghost"
                       disabled={activeRole === 'TENANT_OWNER'}
                       className={`w-12 h-6 rounded-full transition-all relative flex items-center px-1 h-auto p-0 ${
                         activeRole === 'TENANT_OWNER' || activeRole === 'TENANT_ADMIN' ? 'bg-anu-primary' : 'bg-white/10'
                       } ${activeRole === 'TENANT_OWNER' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}`}
                     >
                        <motion.div 
                          animate={{ x: (activeRole === 'TENANT_OWNER' || activeRole === 'TENANT_ADMIN') ? 24 : 0 }}
                          className="w-4 h-4 rounded-full bg-white shadow-sm" 
                        />
                     </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-white/[0.02] border-t border-white/5 flex items-center justify-between">
               <div className="flex items-center gap-2 text-xs text-gray-500 italic">
                  <Info size={14} className="text-anu-primary" />
                  Note: TENANT_OWNER role has implicit bypass for all permissions.
               </div>
               <div className="flex items-center gap-4">
                  <Button 
                      variant="ghost" 
                      size="sm"
                      className="px-6 py-2 text-sm font-bold text-gray-500 hover:text-white transition-all h-auto"
                  >
                      Discard
                  </Button>
                  <Button 
                      variant="ghost" 
                      size="md"
                      className="px-8 py-2 bg-white text-[#020617] rounded-xl font-bold text-sm shadow-lg shadow-white/5 hover:bg-gray-200 transition-all h-auto"
                  >
                      Update Permissions
                  </Button>
               </div>
            </div>
          </section>

          {/* Role Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="p-6 rounded-[2rem] border border-white/5 bg-white/[0.02] flex items-center justify-between group">
                <div className="flex items-center gap-4">
                   <div className="p-3 glass-panel text-gray-400 group-hover:text-white transition-all">
                      <Edit3 size={18} />
                   </div>
                   <div>
                      <h4 className="font-bold text-sm">Clone Role</h4>
                      <p className="text-[10px] text-gray-500">Duplicate this role to use as base.</p>
                   </div>
                </div>
                <ChevronRight size={16} className="text-gray-600 transition-all group-hover:translate-x-1" />
             </div>

             <div className="p-6 rounded-[2rem] border border-red-500/10 bg-red-500/[0.02] flex items-center justify-between group cursor-not-allowed opacity-50">
                <div className="flex items-center gap-4">
                   <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500/40">
                      <Trash2 size={18} />
                   </div>
                   <div>
                      <h4 className="font-bold text-sm text-red-500/40">Archive Role</h4>
                      <p className="text-[10px] text-gray-600">System roles cannot be archived.</p>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoleManagement;
