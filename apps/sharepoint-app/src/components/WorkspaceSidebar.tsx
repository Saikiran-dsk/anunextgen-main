import React from 'react';
import { Briefcase, Settings, Plus, Layout, Shield, FileText } from 'lucide-react';
import { Workspace } from '../store/sharepointStore';

interface SidebarProps {
  workspaces: Workspace[];
  onWorkspaceSelect: (id: number) => void;
  activeId: number | null;
}

const WorkspaceSidebar = ({ workspaces, onWorkspaceSelect, activeId }: SidebarProps) => {
  return (
    <div className="w-72 bg-[#1a1c1e] border-r border-white/5 flex flex-col pt-6 shrink-0 text-white">
      <div className="px-6 mb-10 flex items-center justify-between">
        <div className="flex items-center gap-3 group cursor-pointer">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <Briefcase size={20} className="text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-xs uppercase tracking-widest text-white">AnuShare</span>
            <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-tighter">Enterprise</span>
          </div>
        </div>
      </div>

      <div className="flex-1 px-3 space-y-6 overflow-y-auto custom-scrollbar">
        <div>
          <div className="px-3 mb-2 flex items-center justify-between group">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Workspaces</span>
            <button className="opacity-0 group-hover:opacity-100 p-1 hover:bg-white/5 rounded text-gray-500 transition-opacity">
              <Plus size={14} />
            </button>
          </div>
          
          <div className="space-y-1">
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => onWorkspaceSelect(ws.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all ${
                  activeId === ws.id 
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-[0_0_20px_rgba(79,70,229,0.05)]' 
                    : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
                }`}
              >
                <div className={`w-2 h-2 rounded-full ${activeId === ws.id ? 'bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]' : 'bg-gray-700'}`} />
                <span className="text-xs font-bold tracking-tight truncate">{ws.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <span className="px-3 mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Global Libraries</span>
          <div className="space-y-1">
            <div className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-white/5 rounded-xl cursor-pointer transition-all">
              <Layout size={16} />
              <span className="text-xs font-bold tracking-tight">Policies & HR</span>
            </div>
            <div className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:bg-white/5 rounded-xl cursor-pointer transition-all">
              <Shield size={16} />
              <span className="text-xs font-bold tracking-tight">IT Compliance</span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 bg-white/5 border-t border-white/5">
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Team Online</span>
          </div>
          <span className="text-xs font-black text-indigo-400">12</span>
        </div>
        <button className="w-full flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-xl transition-all text-[10px] font-black uppercase tracking-widest border border-white/5">
           <Settings size={14} /> Team Settings
        </button>
      </div>
    </div>
  );
};

export default WorkspaceSidebar;
