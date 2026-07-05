import React from 'react';
import { Search, Plus, FolderPlus, Upload, Grid, List as ListIcon, Info, Settings } from 'lucide-react';

interface ToolbarProps {
  onUpload: () => void;
  onNewFolder: () => void;
}

const Toolbar = ({ onUpload, onNewFolder }: ToolbarProps) => {
  return (
    <div className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-6 shrink-0">
      <div className="flex-1 max-w-2xl relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" 
          placeholder="Search in Drive..." 
          className="w-full pl-12 pr-4 py-2.5 bg-gray-100 border-none rounded-2xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:bg-white transition-all outline-none"
        />
      </div>

      <div className="flex items-center gap-3">
        <button 
          onClick={onUpload}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20"
        >
          <Upload size={14} /> Upload
        </button>
        
        <button 
          onClick={onNewFolder}
          className="p-2.5 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors border border-gray-100"
          title="New Folder"
        >
          <FolderPlus size={18} />
        </button>

        <div className="h-6 w-[1px] bg-gray-200 mx-1" />

        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button className="p-1.5 text-gray-600 rounded-lg hover:bg-white transition-all shadow-sm">
            <Grid size={16} />
          </button>
          <button className="p-1.5 text-gray-400 rounded-lg hover:bg-white transition-all">
            <ListIcon size={16} />
          </button>
        </div>

        <button className="p-2.5 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
          <Settings size={18} />
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
