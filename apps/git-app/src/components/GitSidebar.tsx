import React from 'react';
import { useGitStore } from '../store/gitStore';
import { 
  GitBranch, GitPullRequest, GitCommit, Search, 
  Settings, Plus, Database, CloudDownload, Terminal,
  ChevronRight, Folder, FileCode, History, Globe
} from 'lucide-react';

const GitSidebar = () => {
    const { repositories, setIsImportWizardOpen } = useGitStore();

    const NavItem = ({ icon: Icon, label, active = false }: any) => (
        <button className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl transition-all group ${
            active 
            ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
            : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
        }`}>
            <div className="flex items-center gap-3">
                <Icon size={18} className={active ? 'text-white' : 'text-slate-400'} />
                <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
            </div>
        </button>
    );

    return (
        <div className="w-72 h-full border-r border-slate-100 bg-white flex flex-col shrink-0">
            <div className="p-8">
                <div className="flex items-center gap-3 mb-10">
                    <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-xl shadow-slate-200">
                        <Terminal size={20} />
                    </div>
                    <div>
                        <h1 className="text-lg font-black text-slate-900 tracking-tight leading-tight">AnuGit</h1>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Enterprise Engine</p>
                    </div>
                </div>

                <div className="space-y-1">
                    <NavItem icon={Database} label="Repositories" active />
                    <NavItem icon={GitPullRequest} label="Pull Requests" />
                    <NavItem icon={Search} label="Code Search" />
                    <NavItem icon={Globe} label="Public Hub" />
                </div>
            </div>

            <div className="flex-1 px-4 space-y-6 overflow-y-auto custom-scrollbar">
                <div>
                    <div className="px-4 mb-4 flex items-center justify-between">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Your Projects</span>
                        <button 
                            onClick={() => setIsImportWizardOpen(true)}
                            className="p-1 text-slate-300 hover:text-slate-600 transition-all"
                        >
                            <CloudDownload size={14} />
                        </button>
                    </div>
                    <div className="space-y-3">
                        <RepoItem name="anunextgen-core" language="Java" />
                        <RepoItem name="anu-vault-sdk" language="TypeScript" />
                        <RepoItem name="data-engine" language="Go" />
                    </div>
                </div>
            </div>

            <div className="p-8 border-t border-slate-50">
                <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all">
                    <Settings size={18} />
                    <span className="text-[10px] font-black uppercase tracking-widest">User Settings</span>
                </button>
            </div>
        </div>
    );
};

const RepoItem = ({ name, language }: any) => (
    <button className="w-full flex items-center justify-between px-4 py-2 hover:bg-slate-50 rounded-xl transition-all group">
        <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-slate-200 group-hover:bg-blue-500 transition-all" />
            <span className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900">{name}</span>
        </div>
        <span className="text-[9px] font-black text-slate-300 uppercase">{language}</span>
    </button>
);

export default GitSidebar;
