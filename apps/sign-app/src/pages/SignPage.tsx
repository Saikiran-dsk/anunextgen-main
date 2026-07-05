import React, { useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import DocumentEditor from '../components/DocumentEditor';
import { useSignStore } from '../store/signStore';
import { Search, Bell, Grid, Plus, FileText } from 'lucide-react';

const SignPage = () => {
  const { currentDocId, setCurrentDocId, fields, setFields, addField } = useSignStore();

  const handleAddField = (type: string, screenX: number, screenY: number) => {
    // Basic coordinate conversion for demo
    const field = {
      id: Date.now(),
      pageNumber: 1,
      x: 30, // Default for demo
      y: 20, // Default for demo
      width: 160,
      height: 60,
      fieldType: type,
      assignedSignerEmail: 'signer@example.com'
    };
    addField(field);
  };

  return (
    <div className="flex h-screen bg-white overflow-hidden font-sans text-gray-900 selection:bg-blue-600/10">
      <Sidebar />
      
      <div className="flex-1 flex flex-col min-w-0">
        {!currentDocId ? (
          <div className="flex-1 flex flex-col">
            {/* Dashboard Header */}
            <header className="h-20 bg-white border-b border-gray-200 flex items-center justify-between px-10 shrink-0">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-xl shadow-slate-200 relative group cursor-pointer transition-transform hover:scale-105 active:scale-95">
                    <Grid size={20} />
                  </div>
                  <div>
                    <h1 className="text-lg font-black tracking-tight text-slate-800">Signing Dashboard</h1>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">6 Documents Active</p>
                  </div>
               </div>

               <div className="flex items-center gap-6">
                 <div className="relative group max-w-sm hidden md:block">
                   <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors" />
                   <input 
                    type="text" 
                    placeholder="Search documents..." 
                    className="pl-12 pr-6 py-2.5 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600/10 focus:bg-white transition-all w-64"
                   />
                 </div>
                 <div className="h-8 w-[1px] bg-slate-100" />
                 <button className="p-2.5 text-slate-400 hover:bg-slate-50 rounded-xl relative transition-all">
                    <Bell size={20} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
                 </button>
               </div>
            </header>

            <main className="flex-1 p-10 overflow-y-auto custom-scrollbar">
               <div className="max-w-7xl mx-auto space-y-12">
                  <section>
                    <div className="flex items-center justify-between mb-8">
                       <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Recent Documents</h2>
                       <button 
                        onClick={() => setCurrentDocId(1)}
                        className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-50 px-4 py-2 rounded-lg hover:bg-blue-100 transition-colors"
                       >
                         View All
                       </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                       {[1, 2, 3].map(i => (
                         <div 
                          key={i}
                          onClick={() => setCurrentDocId(i)}
                          className="group bg-white border border-slate-100 rounded-3xl p-8 hover:shadow-2xl hover:shadow-slate-200/50 transition-all cursor-pointer relative overflow-hidden"
                         >
                           <div className="absolute top-0 left-0 w-1 h-full bg-blue-600 group-hover:w-2 transition-all" />
                           <div className="flex items-center justify-between mb-8">
                             <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                               <FileText size={24} />
                             </div>
                             <div className="px-3 py-1 bg-slate-50 text-[10px] font-black text-slate-400 rounded-full uppercase tracking-widest">
                               Draft
                             </div>
                           </div>
                           <h3 className="text-sm font-black text-slate-800 tracking-tight mb-2 group-hover:text-blue-600 transition-colors">Enterprise Agreement v2.{i}</h3>
                           <p className="text-xs text-slate-400 font-medium mb-6">Last modified 2 hours ago</p>
                           
                           <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                             <div className="flex -space-x-2">
                               {[1, 2].map(u => (
                                 <div key={u} className="w-8 h-8 rounded-xl bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-400">
                                   U{u}
                                 </div>
                               ))}
                             </div>
                             <div className="text-[10px] font-black uppercase tracking-widest text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
                               Open Editor
                             </div>
                           </div>
                         </div>
                       ))}
                    </div>
                  </section>

                  {/* Empty state decorative elements */}
                  <div className="py-24 flex flex-col items-center text-center">
                    <div className="w-24 h-24 rounded-full bg-slate-50 flex items-center justify-center text-slate-200 mb-6">
                      <Plus size={48} />
                    </div>
                    <h3 className="text-lg font-black text-slate-300 uppercase tracking-widest">Start a new signature flow</h3>
                    <p className="text-xs text-slate-400 mt-2 font-medium">Drag PDFs here to begin your secure enterprise document workflow.</p>
                  </div>
               </div>
            </main>
          </div>
        ) : (
          <DocumentEditor fields={fields} onAddField={handleAddField} />
        )}
      </div>
    </div>
  );
};

export default SignPage;
