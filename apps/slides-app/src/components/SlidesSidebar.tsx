import React from 'react';
import { useSlidesStore, Slide } from '../store/slidesStore';
import { Plus, Copy, Trash2, Layout } from 'lucide-react';

interface SlidesSidebarProps {
  slides: Slide[];
  onAddSlide: () => void;
}

const SlidesSidebar = ({ slides, onAddSlide }: SlidesSidebarProps) => {
  const { activeSlideId, setActiveSlideId } = useSlidesStore();

  return (
    <div className="w-64 border-r border-slate-200 bg-white flex flex-col h-full shrink-0">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2">
          <Layout size={16} /> Slides
        </h2>
        <button 
          onClick={onAddSlide}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-blue-600 transition-colors"
        >
          <Plus size={18} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        {slides.map((slide, index) => (
          <div key={slide.id} className="group relative">
            <div className="absolute -left-2 top-0 bottom-0 flex items-center">
              <span className="text-[10px] font-bold text-slate-400">{index + 1}</span>
            </div>
            
            <div 
              onClick={() => setActiveSlideId(slide.id)}
              className={`
                aspect-video rounded-xl border-2 transition-all cursor-pointer overflow-hidden
                ${activeSlideId === slide.id ? 'border-blue-500 shadow-lg scale-[1.02]' : 'border-slate-200 hover:border-slate-300'}
              `}
            >
              <div 
                className="w-full h-full" 
                style={{ backgroundColor: slide.background.type === 'color' ? slide.background.value : '#fff' }}
              >
                {/* Mini preview of elements could go here */}
              </div>
            </div>
            
            <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
              <button className="p-1 bg-white/90 backdrop-blur rounded shadow-sm text-slate-500 hover:text-blue-600">
                <Copy size={12} />
              </button>
              <button className="p-1 bg-white/90 backdrop-blur rounded shadow-sm text-slate-500 hover:text-red-600">
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SlidesSidebar;
