import React from 'react';
import { ICONS } from '../constants';

export const TopNav: React.FC<{ onCreateDoc: () => void; onImportDoc: () => void }> = ({ onCreateDoc, onImportDoc }) => {
  return (
    <header className="bg-surface/70 backdrop-blur-xl flex justify-between items-center w-full px-8 h-16 sticky top-0 z-40 border-b border-white/5">
      <div className="flex items-center gap-6 flex-1">
        <button 
          onClick={onCreateDoc}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-on-primary rounded-lg transition-all active:scale-95 group shadow-lg shadow-primary/20 hover:brightness-110"
        >
          <ICONS.Plus size={18} />
          <span className="font-label text-xs font-bold uppercase tracking-widest hidden sm:inline">New</span>
        </button>
        <button 
          onClick={onImportDoc}
          className="flex items-center gap-2 px-4 py-2 bg-surface-container-highest text-on-surface rounded-lg transition-all active:scale-95 hover:bg-surface-container-high"
        >
          <ICONS.Upload size={18} />
          <span className="font-label text-xs font-bold uppercase tracking-widest hidden sm:inline">Import</span>
        </button>
        <div className="relative w-full max-w-md group">
          <ICONS.Search className="absolute left-3 top-1/2 -translate-y-1/2 text-outline w-4 h-4 group-focus-within:text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search Command Space..."
            className="w-full bg-surface-container border-none rounded-full pl-10 pr-4 py-1.5 text-sm focus:ring-1 focus:ring-primary/50 placeholder:text-outline/50 transition-all"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-outline hover:bg-surface-container-highest hover:text-primary transition-all rounded-full relative">
          <ICONS.Bell size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-tertiary rounded-full border-2 border-surface"></span>
        </button>
        <div className="h-8 w-px bg-outline-variant/30 mx-2"></div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-label text-on-surface font-semibold tracking-tight hidden sm:block">Kaelen Vance</span>
          <div className="w-9 h-9 rounded-full bg-surface-container-highest overflow-hidden border border-primary/20">
            <img 
              src="https://picsum.photos/seed/kaelen/100/100" 
              alt="User profile" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>
    </header>
  );
};
