import React from 'react';
import { useChatStore } from '../store/chatStore';
import { Hash, Lock, Plus, ChevronDown, User, Zap, Star, MessageCircle, AtSign, Clock, MessagesSquare, Settings, Cog } from 'lucide-react';

const ChatSidebar = () => {
    const { channels, activeChannelId, setActiveChannelId } = useChatStore();

    const Section = ({ title, children, icon: Icon }: any) => (
        <div className="mb-10">
            <div className="flex items-center justify-between px-6 mb-4 group">
                <div className="flex items-center gap-2 text-slate-500 group-hover:text-white transition-all cursor-pointer">
                    <ChevronDown size={14} className="stroke-[3] opacity-50" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">{title}</span>
                </div>
                <button className="w-5 h-5 rounded-lg flex items-center justify-center text-slate-500 hover:bg-white/5 hover:text-white transition-all">
                    <Plus size={14} />
                </button>
            </div>
            <div className="space-y-1.5 px-3">
                {children}
            </div>
        </div>
    );

    const Item = ({ channel, active, onClick }: any) => (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all group relative overflow-hidden ${
                active 
                ? 'bg-primary/10 text-white font-black shadow-[0_0_20px_rgba(59,130,246,0.1)]' 
                : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
            }`}
        >
            {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary shadow-[0_0_15px_rgba(59,130,246,1)] rounded-r-full" />
            )}
            {channel.isPrivate ? <Lock size={16} className={active ? 'text-primary' : 'text-slate-500'} /> : <Hash size={16} className={active ? 'text-primary' : 'text-slate-500'} />}
            <span className="text-xs tracking-tight">{channel.name}</span>
        </button>
    );

    const QuickAction = ({ icon: Icon, label, color = 'text-slate-400' }: any) => (
        <button className="w-full flex items-center gap-3 px-7 py-3 text-slate-500 hover:bg-white/[0.03] hover:text-white transition-all group border-l-2 border-transparent hover:border-primary/50">
            <Icon size={18} className={`${color} group-hover:scale-110 transition-transform duration-300`} />
            <span className="text-xs font-bold tracking-wide">{label}</span>
        </button>
    );

    return (
        <div className="w-80 h-full border-r border-white/5 glass-sidebar flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
            {/* Workspace Header */}
            <div className="p-6 mb-4">
                <button className="w-full flex items-center justify-between p-4 bg-white/[0.03] text-white border border-white/10 rounded-[28px] hover:bg-white/[0.08] hover:border-white/20 transition-all shadow-xl backdrop-blur-xl group">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-indigo-600 flex items-center justify-center text-[10px] font-black shadow-[0_0_20px_rgba(59,130,246,0.3)]">
                            AN
                        </div>
                        <div className="text-left">
                            <h2 className="text-xs font-black tracking-tight leading-none mb-1 text-white">AnuNextGen</h2>
                            <p className="text-[10px] text-white/40 font-black uppercase tracking-tighter">Enterprise Plan</p>
                        </div>
                    </div>
                    <ChevronDown size={14} className="text-white/20 group-hover:text-white transition-colors" />
                </button>
            </div>

            {/* Quick Access */}
            <div className="mb-8 border-b border-white/5 py-2">
                <QuickAction icon={Star} label="Favorites" color="text-amber-400" />
                <QuickAction icon={MessageCircle} label="Threads" color="text-emerald-400" />
                <QuickAction icon={AtSign} label="Mentions" color="text-indigo-400" />
                <QuickAction icon={Clock} label="Recent" color="text-slate-400" />
                <QuickAction icon={MessagesSquare} label="Chat" color="text-primary" />
                <QuickAction icon={Settings} label="ApiClient" color="text-purple-400" />
                <QuickAction icon={Cog} label="Tools" color="text-orange-400" />
            </div>

            {/* Channels */}
            <Section title="Channels">
                {channels.map((chan) => (
                    <Item 
                        key={chan.id} 
                        channel={chan} 
                        active={activeChannelId === chan.id}
                        onClick={() => setActiveChannelId(chan.id)}
                    />
                ))}
            </Section>

            {/* Direct Messages */}
            <Section title="Direct Messages">
                {['Sarah Chen', 'James Wilson', 'Alex Rivera'].map((name) => (
                    <button key={name} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-2xl text-slate-400 hover:bg-white/5 hover:text-white transition-all group">
                        <div className="relative">
                            <div className="w-9 h-9 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-white/50 group-hover:text-white group-hover:border-primary/30 transition-all">
                                {name.charAt(0)}
                            </div>
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#050505] shadow-[0_0_10px_rgba(16,185,129,0.4)]" />
                        </div>
                        <span className="text-xs font-bold tracking-tight">{name}</span>
                    </button>
                ))}
            </Section>

            {/* Bottom Actions */}
            <div className="mt-auto p-6">
                <button className="w-full flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-3xl text-emerald-700 hover:bg-emerald-100 transition-all">
                    <Zap size={18} className="fill-emerald-500" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Upgrade Workspace</span>
                </button>
            </div>
        </div>
    );
};

export default ChatSidebar;
