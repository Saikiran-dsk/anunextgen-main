import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Smile, Paperclip, Mic, Globe, Image as ImageIcon, Video, MoreHorizontal, Bolt, MessageCircle, Hash, Lock, AtSign } from 'lucide-react';

const ChatWindow = ({ channel, messages, typingUsers }: any) => {
    const [message, setMessage] = useState('');

    if (!channel) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center bg-transparent p-20 select-none">
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-32 h-32 rounded-[48px] bg-white/[0.03] backdrop-blur-3xl flex items-center justify-center text-primary mb-12 border border-white/10 shadow-[0_0_50px_rgba(59,130,246,0.1)]"
                >
                    <MessageCircle size={48} className="stroke-[1.5] drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                </motion.div>
                <h2 className="text-3xl font-black text-white tracking-tighter mb-4 opacity-90">AnuChat Workspace</h2>
                <p className="text-sm font-medium text-slate-500 text-center max-w-sm leading-relaxed mb-16">
                    Connect with your team in a secured, high-fidelity environment. Select a channel to begin.
                </p>
                
                <div className="grid grid-cols-3 gap-12 opacity-30">
                   {[1,2,3].map(i => (
                    <div key={i} className="flex flex-col items-center gap-4">
                        <div className="w-16 h-1 bg-primary rounded-full shadow-[0_0_10px_rgba(59,130,246,1)]" />
                        <div className="w-10 h-1 bg-white/20 rounded-full" />
                    </div>
                   ))}
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 flex flex-col min-w-0 bg-transparent relative">
            {/* Header */}
            <div className="h-24 px-10 flex items-center justify-between border-b border-white/5 bg-white/[0.01] backdrop-blur-xl shrink-0">
                <div className="flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20 shadow-[0_0_20px_rgba(59,130,246,0.1)]">
                        {channel.isPrivate ? <Lock size={20} /> : <Hash size={20} />}
                    </div>
                    <div>
                        <h2 className="text-base font-black text-white tracking-tight leading-none mb-1.5 overflow-hidden text-ellipsis whitespace-nowrap max-w-[300px]">
                            {channel.name}
                        </h2>
                        <div className="flex items-center gap-2">
                             <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">12 Operators Online</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <button className="p-3.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all"><Globe size={18} /></button>
                    <button className="p-3.5 text-slate-500 hover:text-white hover:bg-white/5 rounded-2xl transition-all"><Bolt size={18} /></button>
                    <div className="h-8 w-[1px] bg-white/5 mx-2" />
                    <button className="px-8 py-3 bg-white/[0.05] border border-white/10 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-white/10 transition-all">Channel Details</button>
                </div>
            </div>

            {/* Message List */}
            <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                {messages.map((msg: any) => (
                    <div key={msg.id} className="flex gap-5 group hover:bg-white/[0.02] -mx-10 px-10 py-6 transition-all border-y border-transparent hover:border-white/5">
                        <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-xs font-black text-white/40 shrink-0 shadow-lg group-hover:border-primary/30 group-hover:text-white transition-all">
                            {msg.senderId.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-3 mb-2">
                                <span className="text-xs font-black text-white tracking-tight opacity-90">{msg.senderId}</span>
                                <span className="text-[10px] font-black text-slate-600 tabular-nums uppercase tracking-widest">
                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed break-words font-medium antialiased">
                                {msg.content}
                            </p>
                            
                            <div className="flex items-center gap-2 mt-5 opacity-0 group-hover:opacity-100 transition-all translate-y-1 group-hover:translate-y-0">
                                <button className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-slate-500 hover:text-primary hover:border-primary/30 hover:bg-primary/10 transition-all flex items-center gap-1.5">👍 <span className="opacity-60 text-[9px]">2</span></button>
                                <button className="px-3.5 py-1.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black text-slate-500 hover:text-primary hover:border-primary/30 hover:bg-primary/10 transition-all flex items-center gap-1.5">🔥 <span className="opacity-60 text-[9px]">1</span></button>
                                <div className="h-4 w-[1px] bg-white/5 mx-1" />
                                <button className="text-[10px] font-black text-primary uppercase tracking-widest hover:brightness-125 px-2 transition-all">Reply In Thread</button>
                            </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-all">
                            <button className="p-2.5 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl border border-white/5 transition-all"><MoreHorizontal size={14} /></button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Typing Indicator */}
            {typingUsers.length > 0 && (
                <div className="px-10 py-2 border-t border-slate-50 bg-white/80 backdrop-blur-md">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] flex items-center gap-2 italic">
                        <span className="flex gap-1">
                            <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" />
                            <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-75" />
                            <span className="w-1 h-1 bg-blue-400 rounded-full animate-bounce delay-150" />
                        </span>
                        {typingUsers.join(', ')} is typing...
                    </p>
                </div>
            )}

            {/* Input Area */}
            <div className="p-10 bg-white/[0.01] backdrop-blur-md">
                <div className="relative bg-white/[0.03] rounded-[32px] shadow-2xl border border-white/10 group focus-within:border-primary/40 focus-within:ring-4 focus-within:ring-primary/10 transition-all p-3">
                    <textarea 
                        rows={1}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder={`Message #${channel.name}`}
                        className="w-full px-7 py-5 bg-transparent border-none outline-none text-sm font-medium text-white placeholder:text-slate-600 resize-none antialiased"
                    />
                    
                    <div className="flex items-center justify-between px-5 py-3 bg-white/[0.03] border border-white/5 rounded-[24px] mt-2">
                        <div className="flex items-center gap-2.5">
                            <button className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"><ImageIcon size={18} /></button>
                            <button className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Video size={18} /></button>
                            <button className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Paperclip size={18} /></button>
                            <div className="h-6 w-[1px] bg-white/5 mx-1" />
                            <button className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"><Smile size={18} /></button>
                            <button className="p-3 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"><AtSign size={18} /></button>
                        </div>
                        
                        <div className="flex items-center gap-4">
                             <button className="p-3 text-slate-500 hover:text-primary transition-all"><Mic size={18} /></button>
                             <button className="px-10 py-4 bg-primary text-on-primary rounded-[22px] shadow-[0_0_20px_rgba(59,130,246,0.2)] hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] hover:brightness-110 active:scale-95 transition-all font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-2.5 group/btn">
                                Dispatch <Send size={15} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                             </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatWindow;
