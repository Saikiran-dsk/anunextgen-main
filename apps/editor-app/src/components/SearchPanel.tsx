import React, { useState } from 'react';
import { Search, X, ChevronRight, Hash, Type, RotateCcw, Replace } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const SearchPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isReplaceOpen, setIsReplaceOpen] = useState(false);

  if (!isOpen) {
     return (
        <button 
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 w-12 h-12 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/40 transition-all active:scale-95 z-50"
        >
           <Search size={20} />
        </button>
     );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[400px] bg-[#111114] border border-white/10 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-4 duration-300">
       <div className="p-4 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
             <Search size={16} className="text-gray-500" />
             <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Find & Replace</span>
          </div>
          <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/5 rounded-lg text-gray-500">
             <X size={16} />
          </button>
       </div>

       <div className="p-5 space-y-4">
          <div className="space-y-2">
             <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsReplaceOpen(!isReplaceOpen)}
                  className={cn("p-1.5 rounded-lg transition-all", isReplaceOpen ? "text-indigo-400 bg-indigo-500/10" : "text-gray-600 hover:text-gray-400")}
                >
                   <ChevronRight size={14} className={cn("transition-transform", isReplaceOpen && "rotate-90")} />
                </button>
                <div className="flex-1 relative">
                   <input 
                     type="text" 
                     placeholder="Find"
                     value={query}
                     onChange={(e) => setQuery(e.target.value)}
                     className="w-full bg-white/5 border border-white/5 focus:border-indigo-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none"
                   />
                   <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      <button className="p-1 text-gray-600 hover:text-gray-200" title="Match Case"><Type size={12} /></button>
                      <button className="p-1 text-gray-600 hover:text-gray-200" title="Regex"><Hash size={12} /></button>
                   </div>
                </div>
             </div>

             {isReplaceOpen && (
                <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
                   <div className="w-7" />
                   <div className="flex-1 relative">
                      <input 
                        type="text" 
                        placeholder="Replace"
                        className="w-full bg-white/5 border border-white/5 focus:border-indigo-500/30 rounded-xl px-4 py-2 text-xs text-white outline-none"
                      />
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                         <button className="p-1 text-gray-600 hover:text-gray-200" title="Replace"><Replace size={12} /></button>
                      </div>
                   </div>
                </div>
             )}
          </div>

          <div className="flex items-center justify-between pt-2">
             <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">0 results</span>
             <div className="flex items-center gap-2">
                <button className="px-4 py-1.5 rounded-xl bg-white/5 border border-white/5 text-[10px] font-bold uppercase hover:bg-white/10 transition-all text-gray-400 hover:text-white">Replace All</button>
             </div>
          </div>
       </div>
    </div>
  );
};

export default SearchPanel;
