import React from 'react';
import { usePlannerStore } from '../store/plannerStore';
import { X, Trash2, Link2, Clock, User, MessageSquare, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const IssueDetailsPanel = () => {
    const { issues, selectedIssueId, isIssuePanelOpen, setIsIssuePanelOpen } = usePlannerStore();
    
    const issue = issues.find(i => i.id === selectedIssueId);

    if (!issue) return null;

    return (
        <AnimatePresence>
            {isIssuePanelOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsIssuePanelOpen(false)}
                        className="fixed inset-0 bg-slate-900/10 backdrop-blur-[2px] z-[100]"
                    />
                    
                    {/* Panel */}
                    <motion.div 
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed right-0 top-0 h-screen w-[600px] bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.05)] border-l border-slate-100 z-[101] flex flex-col"
                    >
                        {/* Header */}
                        <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">AN-10{issue.id}</span>
                                <div className="h-4 w-[1px] bg-slate-100" />
                                <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest bg-blue-50 text-blue-600`}>
                                    {issue.status}
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <button className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                    <Trash2 size={18} />
                                </button>
                                <button 
                                    onClick={() => setIsIssuePanelOpen(false)}
                                    className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                            <h2 className="text-xl font-black text-slate-900 mb-8 leading-tight">
                                {issue.title}
                            </h2>

                            <div className="grid grid-cols-2 gap-10 mb-12">
                                <div className="space-y-6">
                                    <DetailItem icon={User} label="Assignee" value="John Doe" />
                                    <DetailItem icon={Clock} label="Priority" value={issue.priority} isBadge />
                                </div>
                                <div className="space-y-6">
                                    <DetailItem icon={User} label="Reporter" value="Admin" />
                                    <DetailItem icon={Hash} label="Type" value={issue.type} />
                                </div>
                            </div>

                            <div className="mb-12">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Description</h3>
                                <div className="p-6 bg-slate-50 rounded-[32px] text-xs font-medium text-slate-600 leading-relaxed min-h-[120px]">
                                    {issue.description || 'No description provided.'}
                                </div>
                            </div>

                            <div>
                                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 underline decoration-blue-500/30 underline-offset-4">Comments (3)</h3>
                                <div className="space-y-6">
                                    <Comment user="Alex Rivera" text="I've reviewed the API specs, looks good to me!" time="2h ago" />
                                    <Comment user="Sarah Chen" text="Can we double check the schema on PostgreSQL? The status field might need an index." time="45m ago" />
                                    
                                    <div className="mt-8 flex gap-4">
                                        <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-[10px] font-black text-white shrink-0">ME</div>
                                        <div className="flex-1">
                                             <textarea 
                                                placeholder="Add a comment..."
                                                className="w-full p-4 bg-slate-50 border border-slate-50 rounded-2xl text-xs font-medium placeholder:text-slate-300 focus:outline-none focus:bg-white focus:border-blue-100 transition-all min-h-[80px]"
                                            />
                                            <div className="mt-2 flex justify-end">
                                                <button className="px-6 py-2 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl">Comment</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

const DetailItem = ({ icon: Icon, label, value, isBadge }: any) => (
    <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
            <Icon size={12} />
            {label}
        </div>
        <span className={`text-[11px] font-black text-slate-800 ${isBadge ? 'px-2 py-0.5 bg-orange-50 text-orange-600 rounded-lg inline-block w-fit' : ''}`}>
            {value}
        </span>
    </div>
);

const Comment = ({ user, text, time }: any) => (
    <div className="flex gap-4">
        <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-400">
            {user.split(' ').map((n: string) => n[0]).join('')}
        </div>
        <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-black text-slate-900">{user}</span>
                <span className="text-[9px] font-bold text-slate-300 tabular-nums uppercase">{time}</span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 leading-relaxed">{text}</p>
        </div>
    </div>
);

import { Hash } from 'lucide-react';

export default IssueDetailsPanel;
