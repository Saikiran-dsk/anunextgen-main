import React, { useState } from 'react';
import { 
  File, 
  Clock, 
  Search, 
  FolderPlus, 
  MoreVertical, 
  ChevronRight,
  FileCode,
  Languages
} from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const Sidebar = () => {
  const { recentFiles, openFile } = useEditorStore();
  const [activeTab, setActiveTab] = useState<'files' | 'recent' | 'search'>('files');

  return (
    <div className="w-64 h-full bg-[#0a0a0c] border-r border-white/5 flex flex-col">
      {/* Sidebar Header */}
      <div className="p-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
              <FileCode size={16} className="text-indigo-400" />
           </div>
           <span className="font-bold text-sm text-gray-200">Files</span>
        </div>
        <button className="p-1.5 rounded-md hover:bg-white/5 text-gray-500 hover:text-white transition-all">
          <FolderPlus size={18} />
        </button>
      </div>

      {/* Primary Nav */}
      <div className="flex items-center border-b border-white/5">
         {[
           { id: 'files', icon: <ChevronRight size={16} /> },
           { id: 'recent', icon: <Clock size={16} /> },
           { id: 'search', icon: <Search size={16} /> }
         ].map(item => (
           <button
             key={item.id}
             onClick={() => setActiveTab(item.id as any)}
             className={cn(
               "flex-1 py-3 flex items-center justify-center transition-all relative",
               activeTab === item.id ? "text-indigo-400" : "text-gray-600 hover:text-gray-400"
             )}
           >
             {item.icon}
             {activeTab === item.id && <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-indigo-500" />}
           </button>
         ))}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
         {activeTab === 'recent' && (
           <div className="space-y-1">
              <div className="px-3 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest">Recently Opened</div>
              {recentFiles.map((rf, idx) => (
                <div 
                  key={idx}
                  onClick={() => openFile(rf.file)}
                  className="group flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer"
                >
                   <File size={14} className="text-gray-500 group-hover:text-indigo-400" />
                   <div className="flex-1 min-w-0">
                      <div className="text-xs text-gray-400 group-hover:text-white truncate">{rf.file.name}</div>
                      <div className="text-[10px] text-gray-600 truncate">{rf.file.language}</div>
                   </div>
                   <MoreVertical size={14} className="text-gray-700 opacity-0 group-hover:opacity-100 hover:text-white" />
                </div>
              ))}
              {recentFiles.length === 0 && (
                <div className="py-8 text-center px-4">
                   <Clock size={32} className="mx-auto text-gray-800 mb-3" />
                   <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">No recent files</p>
                </div>
              )}
           </div>
         )}

         {activeTab === 'files' && (
           <div className="space-y-1">
              <div className="px-3 py-2 text-[10px] font-bold text-gray-600 uppercase tracking-widest">Workspace</div>
              <div className="group flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-white/5 transition-all cursor-pointer">
                 <ChevronRight size={14} className="text-gray-600" />
                 <span className="text-xs text-gray-400">src</span>
              </div>
           </div>
         )}
      </div>

      {/* Languages Info */}
      <div className="mt-auto p-4 border-t border-white/5 bg-black/20">
         <div className="flex items-center justify-between group cursor-pointer hover:bg-white/5 rounded-xl p-2 transition-all">
            <div className="flex items-center gap-3">
               <Languages size={16} className="text-indigo-500" />
               <span className="text-xs text-gray-400">Language Auto</span>
            </div>
            <ChevronRight size={14} className="text-gray-700" />
         </div>
      </div>
    </div>
  );
};

export default Sidebar;
