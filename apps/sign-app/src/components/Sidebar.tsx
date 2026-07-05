import React from 'react';
import { LayoutDashboard, FileText, Send, CheckCircle, Clock, Trash2, Plus, LogOut } from 'lucide-react';

const Sidebar = () => {
  const menuItems = [
    { icon: <LayoutDashboard size={18} />, label: 'Dashboard', active: true },
    { icon: <FileText size={18} />, label: 'My Documents' },
    { icon: <Clock size={18} />, label: 'Pending' },
    { icon: <CheckCircle size={18} />, label: 'Completed' },
    { icon: <Trash2 size={18} />, label: 'Trash' },
  ];

  return (
    <div className="w-68 bg-[#0f172a] border-r border-white/5 flex flex-col pt-8 shrink-0 text-white selection:bg-blue-500/30">
      <div className="px-6 mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
            <Send size={20} className="text-white -rotate-12" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-sm uppercase tracking-widest text-white">AnuSign</span>
            <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter">Enterprise</span>
          </div>
        </div>
      </div>

      <div className="px-4 mb-8">
         <button className="w-full flex items-center justify-center gap-2 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest shadow-lg shadow-blue-600/30 group">
           <Plus size={16} className="group-hover:rotate-90 transition-transform" /> New Document
         </button>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item, i) => (
          <div
            key={i}
            className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl cursor-pointer transition-all ${
              item.active 
                ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
            }`}
          >
            {item.icon}
            <span className="text-xs font-bold tracking-tight">{item.label}</span>
          </div>
        ))}
      </nav>

      <div className="p-6 mt-auto border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xs font-bold text-gray-400">
            AD
          </div>
          <div className="flex-1 min-w-0">
             <p className="text-[11px] font-bold text-gray-200 truncate">Admin User</p>
             <p className="text-[9px] text-gray-500 truncate">Pro Account</p>
          </div>
          <LogOut size={14} className="text-gray-600" />
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
