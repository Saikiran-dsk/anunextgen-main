import React from 'react';
import { X, FileCode, Plus, Save, Hash, Scissors, Copy, Trash2 } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TabsBar = () => {
  const { tabs, activeTabId, setActiveTab, closeTab } = useEditorStore();

  return (
    <div className="flex items-center bg-[#0a0a0c] border-b border-white/5 h-11 pr-4">
      <div className="flex-1 flex items-center overflow-x-auto no-scrollbar h-full">
        {tabs.map((tab) => (
          <div 
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "group relative flex items-center gap-2 px-4 h-full border-r border-white/5 cursor-pointer transition-all min-w-[140px] max-w-[200px]",
              tab.isActive ? "bg-[#111114] before:absolute before:top-0 before:left-0 before:right-0 before:h-[2px] before:bg-indigo-500" : "hover:bg-white/5"
            )}
          >
            <FileCode size={14} className={cn(
              "transition-colors",
              tab.isActive ? "text-indigo-400" : "text-gray-600 group-hover:text-gray-400"
            )} />
            <span className={cn(
              "text-xs truncate transition-colors",
              tab.isActive ? "text-gray-100 font-medium" : "text-gray-500 group-hover:text-gray-300"
            )}>
              {tab.name}
            </span>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                closeTab(tab.id);
              }}
              className="ml-auto p-1 rounded-md opacity-0 group-hover:opacity-100 hover:bg-white/10 text-gray-500 transition-all"
            >
              <X size={12} />
            </button>
          </div>
        ))}

        <button className="flex items-center justify-center w-11 h-full hover:bg-white/5 text-gray-500 hover:text-indigo-400 transition-all border-r border-white/5">
          <Plus size={18} />
        </button>
      </div>

      <div className="flex items-center gap-4 ml-4">
        <div className="flex items-center gap-1">
           <button className="p-2 text-gray-600 hover:text-gray-200 hover:bg-white/5 rounded-lg transition-all" title="Duplicate">
              <Copy size={16} />
           </button>
           <button className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-500/5 rounded-lg transition-all" title="Delete">
              <Trash2 size={16} />
           </button>
        </div>
        <button className="flex items-center gap-2 px-4 py-1.5 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white transition-all text-xs font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20 active:scale-95">
          <Save size={14} />
          Save
        </button>
      </div>
    </div>
  );
};

export default TabsBar;
