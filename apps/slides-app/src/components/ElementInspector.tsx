import React from 'react';
import { useSlidesStore, SlideElement } from '../store/slidesStore';
import { Settings, Maximize2, Palette, Type as TypeIcon, AlignCenter } from 'lucide-react';

interface ElementInspectorProps {
  selectedElement: SlideElement | null;
  onUpdateElement: (id: string, updates: Partial<SlideElement>) => void;
}

const ElementInspector = ({ selectedElement, onUpdateElement }: ElementInspectorProps) => {
  if (!selectedElement) {
    return (
      <div className="w-72 border-l border-slate-200 bg-white flex flex-col items-center justify-center p-8 text-center shrink-0">
        <div className="w-16 h-16 rounded-3xl bg-slate-50 flex items-center justify-center mb-4 border border-slate-100">
          <Settings className="text-slate-300" size={32} />
        </div>
        <h3 className="text-sm font-bold text-slate-700">No selection</h3>
        <p className="text-xs text-slate-400 mt-2">Select an element on the stage to edit its properties.</p>
      </div>
    );
  }

  return (
    <div className="w-72 border-l border-slate-200 bg-white flex flex-col h-full shrink-0 overflow-y-auto custom-scrollbar">
      <div className="p-4 border-b border-slate-100">
        <h2 className="text-sm font-bold text-slate-700 flex items-center gap-2 uppercase tracking-widest text-[10px]">
          <Settings size={14} className="text-blue-500" /> Element Properties
        </h2>
      </div>

      <div className="p-6 space-y-8">
        {/* Transform */}
        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <Maximize2 size={12} /> Geometry
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">PosX</label>
              <input 
                type="number" 
                value={Math.round(selectedElement.x)} 
                onChange={(e) => onUpdateElement(selectedElement.id, { x: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">PosY</label>
              <input 
                type="number" 
                value={Math.round(selectedElement.y)} 
                onChange={(e) => onUpdateElement(selectedElement.id, { y: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">Width</label>
              <input 
                type="number" 
                value={Math.round(selectedElement.width)} 
                onChange={(e) => onUpdateElement(selectedElement.id, { width: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">Height</label>
              <input 
                type="number" 
                value={Math.round(selectedElement.height)} 
                onChange={(e) => onUpdateElement(selectedElement.id, { height: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500"
              />
            </div>
          </div>
        </section>

        {/* Style */}
        <section>
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
            <Palette size={12} /> Appearance
          </h3>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">Fill Color</label>
              <div className="flex gap-2">
                <input 
                  type="color" 
                  value={selectedElement.fill || '#3b82f6'} 
                  onChange={(e) => onUpdateElement(selectedElement.id, { fill: e.target.value })}
                  className="w-10 h-10 border-none rounded-lg cursor-pointer bg-transparent"
                />
                <input 
                  type="text" 
                  value={selectedElement.fill || '#3b82f6'} 
                  onChange={(e) => onUpdateElement(selectedElement.id, { fill: e.target.value })}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 uppercase"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500">Opacity ({Math.round((selectedElement.opacity ?? 1) * 100)}%)</label>
              <input 
                type="range" 
                min="0" max="1" step="0.01"
                value={selectedElement.opacity ?? 1} 
                onChange={(e) => onUpdateElement(selectedElement.id, { opacity: parseFloat(e.target.value) })}
                className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
              />
            </div>
          </div>
        </section>

        {/* Text Options */}
        {selectedElement.type === 'text' && (
          <section>
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
              <TypeIcon size={12} /> Typography
            </h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500">Content</label>
                <textarea 
                  value={selectedElement.content || ''} 
                  onChange={(e) => onUpdateElement(selectedElement.id, { content: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700 outline-none focus:border-blue-500 min-h-[80px]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500">Font Size</label>
                <input 
                  type="number" 
                  value={selectedElement.fontSize || 24} 
                  onChange={(e) => onUpdateElement(selectedElement.id, { fontSize: parseInt(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-bold text-slate-700"
                />
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ElementInspector;
