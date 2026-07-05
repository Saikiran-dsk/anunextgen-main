import React from 'react';
import { Type, Square, GraduationCap, Image as ImageIcon, Video, Play, Monitor, Share2, Layers } from 'lucide-react';
import { SlideElement } from '../store/slidesStore';

interface ToolbarProps {
  onAddElement: (type: SlideElement['type']) => void;
}

const Toolbar = ({ onAddElement }: ToolbarProps) => {
  return (
    <div className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-3 border-r border-slate-100 mr-2">
          <button 
            onClick={() => onAddElement('text')}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
            title="Text box"
          >
            <Type size={18} />
          </button>
          <button 
            onClick={() => onAddElement('rect')}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
            title="Rectangle"
          >
            <Square size={18} />
          </button>
          <button 
            onClick={() => onAddElement('circle')}
            className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors"
            title="Shape"
          >
            <Layers size={18} />
          </button>
        </div>
        
        <div className="flex items-center gap-1.5 px-3 border-r border-slate-100 mr-2">
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors" title="Upload Image">
            <ImageIcon size={18} />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-600 transition-colors" title="Add Video">
            <Video size={18} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="flex items-center gap-2 px-4 py-2 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors font-bold text-xs uppercase tracking-widest">
          <Share2 size={14} /> Collaborate
        </button>
        <div className="h-6 w-[1px] bg-slate-200" />
        <button 
          onClick={() => window.open('/slides/present', '_blank', 'width=1920,height=1080')}
          className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-bold text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20"
        >
          <Monitor size={14} /> Present
        </button>
      </div>
    </div>
  );
};

export default Toolbar;
