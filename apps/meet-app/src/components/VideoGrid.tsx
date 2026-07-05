import React from 'react';
import { MicOff, Pin, Maximize2, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoGrid = ({ participants, isVideoOff }: any) => {
  // Mock grid layout logic
  const getGridCols = (count: number) => {
    if (count <= 1) return 'grid-cols-1';
    if (count <= 2) return 'grid-cols-2';
    if (count <= 4) return 'grid-cols-2';
    return 'grid-cols-3';
  };

  return (
    <div className={`flex-1 grid ${getGridCols(participants.length + 1)} gap-4 p-4 min-h-0 bg-[#020617] relative overflow-hidden`}>
      {/* Background Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 blur-[120px] rounded-full pointer-events-none" />
      
      {/* Local Video Stream */}
      <motion.div 
        layout
        className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white/5 group shadow-2xl"
      >
        {isVideoOff ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <div className="w-24 h-24 rounded-full bg-slate-700 flex items-center justify-center text-3xl font-black text-slate-400 shadow-xl border-4 border-slate-600/50">
              ME
            </div>
            <p className="mt-6 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">Video Paused</p>
          </div>
        ) : (
          <div className="w-full h-full bg-slate-800 flex items-center justify-center">
            <p className="text-white font-black text-xl tracking-tighter opacity-10">LOCAL_STREAM_SURFACE</p>
          </div>
        )}
        
        <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-[10px] font-bold text-white uppercase tracking-widest">You (Host)</span>
        </div>
      </motion.div>

      {/* Remote Participant Streams */}
      <AnimatePresence>
        {participants.map((p: any) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="relative rounded-3xl overflow-hidden bg-slate-900 border border-white/5 group shadow-2xl"
          >
            <div className="w-full h-full bg-slate-800 flex items-center justify-center">
               <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400 font-bold text-lg mb-4 border border-blue-500/30">
                    {p.name.charAt(0)}
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{p.name}</p>
               </div>
            </div>

            <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 bg-black/40 backdrop-blur-md rounded-xl border border-white/10">
              {p.isMuted && <MicOff size={10} className="text-red-400" />}
              <span className="text-[10px] font-bold text-white uppercase tracking-widest">{p.name}</span>
            </div>

            <div className="absolute top-4 right-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">
              <button className="p-2 bg-black/40 backdrop-blur-md rounded-xl text-white hover:bg-black/60 border border-white/10"><Pin size={14} /></button>
              <button className="p-2 bg-black/40 backdrop-blur-md rounded-xl text-white hover:bg-black/60 border border-white/10"><Maximize2 size={14} /></button>
              <button className="p-2 bg-black/40 backdrop-blur-md rounded-xl text-white hover:bg-black/60 border border-white/10"><MoreHorizontal size={14} /></button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default VideoGrid;
