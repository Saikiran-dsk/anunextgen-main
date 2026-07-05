import React from 'react';
import { usePlannerStore } from '../store/plannerStore';
import { 
  Layout, ListTodo, Zap, BarChart2, Settings, 
  ChevronDown, Plus, Hash, Target, Box, Triangle
} from 'lucide-react';

const PlannerSidebar = () => {
    const { projects, activeProjectId, setActiveProjectId } = usePlannerStore();

    const NavItem = ({ icon: Icon, label, active = false }: any) => (
        <button className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl transition-all group ${
            active 
            ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}>
            <div className="flex items-center gap-3">
                <Icon size={18} className={active ? 'text-white/70' : 'text-slate-400'} />
                <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
            </div>
        </button>
    );

    return (
        <div className="w-72 h-full border-r border-slate-100 bg-white flex flex-col shrink-0">
            {/* Project Selector */}
            <div className="p-8">
                <button className="w-full flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-[24px] hover:bg-slate-100 transition-all group">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
                            <Target size={14} />
                        </div>
                        <div className="text-left">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Active Project</p>
                            <p className="text-xs font-black text-slate-900">AnuNextGen Kit</p>
                        </div>
                    </div>
                    <ChevronDown size={14} className="text-slate-300" />
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 px-4 space-y-1">
                <div className="py-4 px-4">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Agile Planning</span>
                </div>
                
                <NavItem icon={Layout} label="Kanban Board" active />
                <NavItem icon={ListTodo} label="Backlog" />
                <NavItem icon={Zap} label="Active Sprint" />
                <NavItem icon={BarChart2} label="Reports" />
                
                <div className="py-8 px-4">
                    <div className="flex items-center justify-between mb-6">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Projects</span>
                         <Plus size={14} className="text-slate-300 cursor-pointer hover:text-slate-600" />
                    </div>
                    <div className="space-y-4">
                        <ProjectItem label="Website Redesign" color="bg-orange-500" />
                        <ProjectItem label="Mobile App" color="bg-emerald-500" />
                        <ProjectItem label="Cloud Infrastructure" color="bg-indigo-500" />
                    </div>
                </div>
            </div>

            {/* Bottom Actions */}
            <div className="p-8 border-t border-slate-50">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all">
                    <Settings size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Project Settings</span>
                </button>
            </div>
        </div>
    );
};

const ProjectItem = ({ label, color }: any) => (
    <div className="flex items-center gap-3 group cursor-pointer">
        <div className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors">{label}</span>
    </div>
);

export default PlannerSidebar;
