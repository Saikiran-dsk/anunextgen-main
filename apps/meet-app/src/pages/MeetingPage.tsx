import React from 'react';
import VideoGrid from '../components/VideoGrid';
import MeetingToolbar from '../components/MeetingToolbar';
import { useMeetStore } from '../store/meetingStore';
import { useWebRTC } from '../hooks/useWebRTC';
import { motion } from 'framer-motion';
import { Video, ShieldCheck, Info } from 'lucide-react';

const MeetingPage = () => {
  const { isInMeeting, currentMeetingId, setInMeeting, setMeetingId, participants, isVideoOff } = useMeetStore();
  useWebRTC(currentMeetingId);

  if (!isInMeeting) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-white p-20">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full text-center"
        >
          <div className="w-20 h-20 rounded-[40px] bg-emerald-500/10 flex items-center justify-center text-emerald-600 mx-auto mb-10 shadow-xl shadow-emerald-500/5 border border-emerald-500/20">
            <Video size={40} className="stroke-[1.5]" />
          </div>
          
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter mb-4">Start Video Conference</h1>
          <p className="text-sm font-medium text-slate-400 mb-10 leading-relaxed">
            Secure, end-to-end encrypted video meetings for enterprise collaboration. Join instantly or schedule for later.
          </p>

          <div className="space-y-4">
            <button 
              onClick={() => {
                setMeetingId('DEMO-ROOM-123');
                setInMeeting(true);
              }}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-3xl transition-all font-black text-[11px] uppercase tracking-[0.2em] shadow-2xl shadow-blue-600/30 active:scale-95"
            >
              Start Instant Meeting
            </button>
            <div className="flex items-center gap-4">
               <input 
                type="text" 
                placeholder="Enter meeting code" 
                className="flex-1 px-8 py-4 bg-slate-50 border-none rounded-3xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-600/10 transition-all"
               />
               <button className="px-10 py-4 bg-slate-900 hover:bg-black text-white rounded-3xl transition-all font-black text-[11px] uppercase tracking-[0.2em] shadow-xl shadow-slate-200 active:scale-95">
                 Join
               </button>
            </div>
          </div>

          <div className="mt-12 flex items-center justify-center gap-2 text-slate-400">
            <ShieldCheck size={16} className="text-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Safe & Secure Cluster</span>
          </div>
        </motion.div>

        {/* Decorative Grid */}
        <div className="mt-24 grid grid-cols-3 gap-6 opacity-30">
          {[1, 2, 3].map(i => (
            <div key={i} className="w-16 h-1 bg-slate-100 rounded-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#020617] overflow-hidden selection:bg-blue-500/30">
      {/* Top Floating Info Bar */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-black/40 backdrop-blur-2xl rounded-2xl border border-white/10 z-50">
         <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
         <span className="text-[10px] font-black text-white uppercase tracking-[0.3em]">00:14:23</span>
         <div className="h-4 w-[1px] bg-white/10" />
         <button className="text-white/40 hover:text-white transition-colors">
           <Info size={14} />
         </button>
      </div>

      <VideoGrid participants={participants} isVideoOff={isVideoOff} />
      <MeetingToolbar />
    </div>
  );
};

export default MeetingPage;
