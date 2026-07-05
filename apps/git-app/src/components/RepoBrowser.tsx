import React from 'react';
import { useGitStore } from '../store/gitStore';
import { Folder, FileCode, ChevronRight, Clock, User, GitBranch } from 'lucide-react';

const RepoBrowser = () => {
    const { currentPath } = useGitStore();

    const items = [
        { name: 'src', type: 'folder', lastCommit: 'Merge pull request #42', time: '2h ago' },
        { name: 'tests', type: 'folder', lastCommit: 'Update unit tests', time: '5h ago' },
        { name: 'package.json', type: 'file', lastCommit: 'Bump version to 1.2.0', time: '1d ago' },
        { name: 'README.md', type: 'file', lastCommit: 'Update documentation', time: '3d ago' },
        { name: 'vite.config.ts', type: 'file', lastCommit: 'Configure federation', time: '1w ago' },
    ];

    return (
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
            {/* Repo Header */}
            <div className="h-24 px-10 border-b border-slate-50 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                         <h2 className="text-xl font-black text-slate-900 tracking-tight">anunextgen-core</h2>
                         <span className="px-2.5 py-1 bg-slate-50 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-lg border border-slate-100">Public</span>
                    </div>
                    <div className="h-6 w-[1px] bg-slate-100" />
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all border border-slate-100">
                        <GitBranch size={14} /> main <ChevronRight size={12} className="text-slate-300" />
                    </button>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-4 text-slate-400">
                        <div className="flex items-center gap-1.5"><History size={16} /><span className="text-[10px] font-black tabular-nums">1,240</span></div>
                        <div className="flex items-center gap-1.5"><GitBranch size={16} /><span className="text-[10px] font-black tabular-nums">12</span></div>
                    </div>
                    <button className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-[24px] hover:bg-black transition-all shadow-xl shadow-slate-200">
                        <Plus size={16} /> New File
                    </button>
                </div>
            </div>

            {/* Path Breadcrumbs */}
            <div className="px-10 py-5 bg-slate-50/30 flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50">
                <span className="hover:text-slate-900 cursor-pointer transition-colors">anunextgen-core</span>
                <ChevronRight size={10} />
                <span className="text-slate-900">{currentPath === '/' ? 'root' : currentPath}</span>
            </div>

            {/* File List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="table w-full">
                    <div className="table-header-group">
                        <div className="table-row text-[10px] font-black text-slate-300 uppercase tracking-widest text-left">
                            <div className="table-cell px-10 py-4">Name</div>
                            <div className="table-cell px-10 py-4">Last Message</div>
                            <div className="table-cell px-10 py-4 text-right">Time</div>
                        </div>
                    </div>
                    <div className="table-row-group">
                        {items.map((item, i) => (
                            <div key={i} className="table-row group hover:bg-slate-50/50 cursor-pointer transition-colors border-b border-slate-50/50">
                                <div className="table-cell px-10 py-5">
                                    <div className="flex items-center gap-4">
                                        {item.type === 'folder' ? 
                                            <Folder size={18} className="text-blue-500 fill-blue-500/10" /> : 
                                            <FileCode size={18} className="text-slate-400" />
                                        }
                                        <span className="text-xs font-black text-slate-800 tracking-tight">{item.name}</span>
                                    </div>
                                </div>
                                <div className="table-cell px-10 py-5">
                                    <span className="text-[11px] font-medium text-slate-500 line-clamp-1">{item.lastCommit}</span>
                                </div>
                                <div className="table-cell px-10 py-5 text-right whitespace-nowrap">
                                    <span className="text-[10px] font-bold text-slate-400 tabular-nums uppercase">{item.time}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

import { History, Plus } from 'lucide-react';

export default RepoBrowser;
