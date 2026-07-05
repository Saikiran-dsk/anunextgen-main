import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Building2, CreditCard, Package, Activity, Settings, LogOut } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const Sidebar = () => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Building2, label: 'Tenants', path: '/tenants' },
    { icon: CreditCard, label: 'Billing', path: '/billing' },
    { icon: Package, label: 'Products', path: '/products' },
    { icon: Activity, label: 'System Logs', path: '/logs' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className="w-72 bg-[#020617] border-r border-white/5 flex flex-col p-6">
      <div className="flex items-center gap-3 mb-12 px-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center font-black text-xl">
          A
        </div>
        <div className="flex flex-col">
          <span className="font-bold tracking-tighter">Admin Console</span>
          <span className="text-[10px] uppercase tracking-widest text-purple-400 font-bold">Control Plane</span>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        {menuItems.map(item => (
          <NavLink
            key={item.label}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-4 p-4 rounded-2xl transition-all group",
              isActive ? "bg-white/5 text-white" : "text-gray-500 hover:text-white hover:bg-white/[0.02]"
            )}
          >
            <item.icon size={20} className="group-hover:text-purple-400 transition-colors" />
            <span className="font-medium text-sm">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="pt-6 border-t border-white/5 space-y-4">
        <div className="flex items-center gap-3 px-4">
           <div className="w-8 h-8 rounded-full bg-purple-600/20 border border-purple-600/40 flex items-center justify-center text-[10px] font-bold text-purple-400">
             SP
           </div>
           <div className="flex flex-col">
             <span className="text-xs font-bold">Principal Architect</span>
             <span className="text-[10px] text-gray-500">Super Admin</span>
           </div>
        </div>
        <button className="w-full flex items-center gap-4 p-4 text-gray-500 hover:text-red-400 transition-all rounded-2xl hover:bg-red-400/5">
          <LogOut size={18} />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
