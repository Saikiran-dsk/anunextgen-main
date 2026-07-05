import React from 'react';
import { Mic, MicOff, Video, VideoOff, Monitor, MonitorOff, PhoneOff, MessageSquare, Users, Settings, MoreVertical, Hand, Shield, Circle, Square } from 'lucide-react';
import { useMeetStore } from '../store/meetingStore';

const MeetingToolbar = () => {
  const { isMuted, isVideoOff, isSharingScreen, isRecording, toggleMute, toggleVideo, toggleScreenShare, toggleRecording, setInMeeting } = useMeetStore();

  const ControlButton = ({ active, onClick, icon: Icon, activeIcon: ActiveIcon, danger, label }: any) => (
    <div className="flex flex-col items-center gap-1 group">
      <button
        onClick={onClick}
        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 relative ${
          danger 
            ? 'bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/20' 
            : active 
              ? 'bg-white/10 text-white hover:bg-white/20' 
              : 'bg-white text-slate-900 shadow-xl shadow-slate-200'
        }`}
      >
        {active ? <ActiveIcon size={20} /> : <Icon size={20} />}
      </button>
      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">
        {label}
      </span>
    </div>
  );

  return (
    <div className="h-24 bg-white/80 backdrop-blur-3xl border-t border-slate-100 flex items-center justify-between px-10 shrink-0 z-50">
      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <h3 className="text-sm font-black text-slate-800 tracking-tight">Enterprise Sync #412</h3>
          {isRecording ? (
            <p className="text-[10px] font-bold text-red-500 uppercase tracking-tighter flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" /> Recording Active
            </p>
          ) : (
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Ready to record</p>
          )}
        </div>
        <div className="h-8 w-[1px] bg-slate-100" />
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-[10px] font-black text-slate-500 uppercase tracking-widest border border-slate-100">
           <Shield size={12} className="text-blue-500" /> End-to-End Encrypted
        </div>
      </div>

      <div className="flex items-center gap-4">
        <ControlButton 
          active={isMuted} 
          onClick={toggleMute} 
          icon={Mic} 
          activeIcon={MicOff} 
          label="Mute"
        />
        <ControlButton 
          active={isVideoOff} 
          onClick={toggleVideo} 
          icon={Video} 
          activeIcon={VideoOff} 
          label="Camera"
        />
        <ControlButton 
          active={isSharingScreen} 
          onClick={toggleScreenShare} 
          icon={Monitor} 
          activeIcon={MonitorOff} 
          label="Share"
        />
        <ControlButton 
          active={isRecording} 
          onClick={toggleRecording} 
          icon={Circle} 
          activeIcon={Square} 
          label={isRecording ? "Stop" : "Record"}
          danger={isRecording}
        />
        <ControlButton icon={Hand} label="Raise" />
        <ControlButton 
          danger 
          onClick={() => setInMeeting(false)} 
          icon={PhoneOff} 
          label="Leave"
        />
      </div>

      <div className="flex items-center gap-6">
        <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-2xl transition-all relative">
          <MessageSquare size={20} />
          <span className="absolute top-2 right-2 w-2 h-2 bg-blue-500 rounded-full border-2 border-white" />
        </button>
        <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-2xl transition-all">
          <Users size={20} />
        </button>
        <div className="h-8 w-[1px] bg-slate-100" />
        <button className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-2xl transition-all">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
};

export default MeetingToolbar;
