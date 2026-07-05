import React from 'react';
import { useNotificationStore } from '../store/notificationStore';
import { Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const NotificationBell = () => {
    const { unreadCount, isOpen, setIsOpen } = useNotificationStore();

    return (
        <button 
            onClick={() => setIsOpen(!isOpen)}
            className="relative p-2.5 rounded-2xl bg-white border border-slate-100 text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all shadow-sm group"
        >
            <Bell size={20} className={unreadCount > 0 ? "animate-wiggle" : ""} />
            <AnimatePresence>
                {unreadCount > 0 && (
                    <motion.div 
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 border-2 border-white rounded-full flex items-center justify-center text-[9px] font-black text-white shadow-sm"
                    >
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
};

export default NotificationBell;
