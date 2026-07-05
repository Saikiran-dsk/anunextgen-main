import React, { useState } from 'react';
import { PenTool, Calendar, Type, CheckSquare, X, Info } from 'lucide-react';
import { SignatureField } from '../store/signStore';

interface FieldOverlayProps {
  fields: SignatureField[];
  onAddField: (type: string, x: number, y: number) => void;
}

const DocumentEditor = ({ fields, onAddField }: FieldOverlayProps) => {
  const [activeTab, setActiveTab] = useState('FIELDS');

  return (
    <div className="flex-1 flex flex-col bg-[#f1f5f9] relative overflow-hidden">
      {/* Top Toolbar */}
      <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 z-10 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="p-2 bg-blue-50 rounded-xl text-blue-600">
            <PenTool size={18} />
          </div>
          <h2 className="text-sm font-black uppercase tracking-widest text-gray-800">Review & Prepare</h2>
        </div>

        <div className="flex items-center gap-3">
          <button className="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest border border-gray-200">
            Discard
          </button>
          <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-blue-600/20">
            Send for Signing
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Field Palette */}
        <div className="w-80 bg-white border-r border-gray-200 p-6 flex flex-col shrink-0 z-10">
          <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
            <button 
              onClick={() => setActiveTab('FIELDS')}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'FIELDS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
            >
              Fields
            </button>
            <button 
              onClick={() => setActiveTab('SIGNERS')}
              className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'SIGNERS' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
            >
              Signers
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Contract Fields</p>
            
            <div 
              draggable 
              onDragEnd={(e) => onAddField('SIGNATURE', e.clientX, e.clientY)}
              className="group flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/5 transition-all cursor-grab active:cursor-grabbing"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                <PenTool size={20} />
              </div>
              <span className="text-xs font-bold text-gray-700">Signature</span>
            </div>

            <div className="group flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-500/5 transition-all cursor-grab">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 group-hover:scale-110 transition-transform">
                <Calendar size={20} />
              </div>
              <span className="text-xs font-bold text-gray-700">Date Signed</span>
            </div>

            <div className="group flex items-center gap-4 p-4 bg-white border border-gray-100 rounded-2xl hover:border-purple-500 hover:shadow-xl hover:shadow-purple-500/5 transition-all cursor-grab">
              <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 group-hover:scale-110 transition-transform">
                <Type size={20} />
              </div>
              <span className="text-xs font-bold text-gray-700">Text Field</span>
            </div>
          </div>

          <div className="mt-8 p-4 bg-blue-50 border border-blue-100 rounded-2xl">
            <div className="flex items-center gap-2 text-blue-600 mb-2">
              <Info size={14} />
              <span className="text-[10px] font-black uppercase tracking-widest">Tip</span>
            </div>
            <p className="text-[10px] text-blue-600/70 font-medium leading-relaxed">
              Drag and drop fields onto the document preview to assign signing locations for the recipients.
            </p>
          </div>
        </div>

        {/* Main Document Preview Area */}
        <div className="flex-1 p-12 overflow-y-auto custom-scrollbar flex justify-center bg-[#f8fafc] relative">
          <div className="w-full max-w-[800px] bg-white shadow-2xl shadow-gray-200/50 min-h-[1100px] relative rounded-sm border border-gray-200 group">
             {/* Decorative Page Grid */}
             <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '24px 24px' }} />
             
             {/* Render Placed Fields */}
             {fields.map(field => (
               <div 
                 key={field.id}
                 style={{ left: `${field.x}%`, top: `${field.y}%`, width: `${field.width}px`, height: `${field.height}px` }}
                 className="absolute border-2 border-dashed border-blue-500 bg-blue-50/50 flex flex-col items-center justify-center rounded-lg shadow-lg group/field transition-all hover:scale-105"
               >
                 <div className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover/field:opacity-100 cursor-pointer shadow-lg active:scale-90 transition-all">
                   <X size={12} />
                 </div>
                 <div className="text-blue-600 mb-1">
                   {field.fieldType === 'SIGNATURE' ? <PenTool size={16} /> : <Type size={16} />}
                 </div>
                 <p className="text-[8px] font-black uppercase tracking-tighter text-blue-600">{field.fieldType}</p>
                 <div className="absolute bottom-1 right-1 px-1 bg-blue-600 text-[6px] text-white rounded font-black tracking-widest uppercase">
                   Signer 1
                 </div>
               </div>
             ))}

             <div className="p-20 text-center pointer-events-none">
               <h1 className="text-4xl font-black text-gray-200 uppercase tracking-tighter opacity-10 rotate-[-45deg] select-none py-48 text-nowrap">
                  PLACEHOLDER DOCUMENT PREVIEW
               </h1>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentEditor;
