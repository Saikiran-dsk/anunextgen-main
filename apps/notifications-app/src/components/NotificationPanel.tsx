import React from 'react';
import { useNotificationStore } from '../store/mailStore'; // Wait, need to fix this import
import { useNotificationStore as useNotifStore } from '../store/notificationStore';
import { X, CheckCheck, MessageSquare, Calendar, ShieldCheck, FileText, BellOff } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationPanel = () => {
    const { notifications, isOpen, setIsOpen, markAsRead } = useNotifStore();

    if (!isOpen) return null;

    const getIcon = (type: string) => {
        switch (type) {
            case 'CHAT': return <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center"><MessageSquare size={18} /></div>;
            case 'MEETING': return <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center"><Calendar size={18} /></div>;
            case 'SIGN': return <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center"><FileText size={18} /></div>;
            default: return <div className="w-10 h-10 rounded-xl bg-slate-50 text-slate-500 flex items-center justify-center"><ShieldCheck size={18} /></div>;
        }
    };

    return (
        <div className="absolute right-0 top-16 w-[420px] bg-white rounded-[32px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] border border-slate-100 flex flex-col z-[100] overflow-hidden">
            {/* Panel Header */}
            <div className="px-8 py-5 border-b border-slate-50 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Notifications</h3>
                <div className="flex items-center gap-2">
                    <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors" title="Mark all as read">
                        <CheckCheck size={18} />
                    </button>
                    <button 
                        onClick={() => setIsOpen(false)}
                        className="p-2 text-slate-400 hover:text-slate-900 transition-colors"
                    >
                        <X size={18} />
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 max-h-[520px] overflow-y-auto custom-scrollbar">
                {notifications.length === 0 ? (
                    <div className="p-12 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 rounded-[32px] bg-slate-50 flex items-center justify-center text-slate-200 mb-6">
                            <BellOff size={24} />
                        </div>
                        <p className="text-xs font-bold text-slate-400">All caught up! No new alerts.</p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-50">
                        {notifications.map((notif) => (
                            <div 
                                key={notif.id}
                                className={`px-8 py-6 flex items-start gap-4 transition-all relative group cursor-pointer hover:bg-slate-50/50 ${!notif.isRead ? 'bg-blue-50/20' : ''}`}
                                onClick={() => markAsRead(notif.id)}
                            >
                                {getIcon(notif.type)}
                                <div className="flex-1 min-w-0">
                                    <h4 className={`text-xs mb-1 truncate ${!notif.isRead ? 'font-black text-slate-900' : 'font-bold text-slate-600'}`}>
                                        {notif.title}
                                    </h4>
                                    <p className="text-[11px] font-medium text-slate-500 leading-relaxed mb-2">
                                        {notif.message}
                                    </p>
                                    <span className="text-[9px] font-bold text-slate-400 tabular-nums uppercase tracking-tight">
                                        {formatDistanceToNow(new Date(notif.createdAt))} ago
                                    </span>
                                </div>
                                {!notif.isRead && (
                                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0 shadow-lg shadow-blue-500/50" />
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer */}
            <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-50 text-center">
                <button className="text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-[0.2em] transition-all">
                    View All Activity
                </button>
            </div>
        </div>
    );
};

export default NotificationPanel;
