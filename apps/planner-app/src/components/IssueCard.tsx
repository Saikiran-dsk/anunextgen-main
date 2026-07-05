import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { MessageSquare, Paperclip, MoreVertical, Bug, Bookmark, CheckSquare } from 'lucide-react';

const IssueCard = ({ issue }: any) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: issue.id });

    const style = {
        transform: CSS.Translate.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 100 : 1
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'BUG': return <Bug size={14} className="text-red-500" />;
            case 'STORY': return <Bookmark size={14} className="text-emerald-500 fill-emerald-500/20" />;
            default: return <CheckSquare size={14} className="text-blue-500" />;
        }
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'CRITICAL': return 'bg-red-50 text-red-600';
            case 'HIGH': return 'bg-orange-50 text-orange-600';
            default: return 'bg-slate-50 text-slate-500';
        }
    };

    return (
        <div 
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            onClick={() => {
                usePlannerStore.getState().setSelectedIssueId(issue.id);
                usePlannerStore.getState().setIsIssuePanelOpen(true);
            }}
            className={`bg-white p-5 rounded-[24px] shadow-sm border border-slate-100 cursor-grab hover:shadow-xl hover:shadow-slate-200/50 hover:border-blue-100 transition-all group`}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                    {getTypeIcon(issue.type)}
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-tighter">AN-10{issue.id}</span>
                </div>
                <button className="text-slate-200 group-hover:text-slate-400"><MoreVertical size={14} /></button>
            </div>

            <h4 className="text-xs font-black text-slate-800 leading-relaxed mb-4 line-clamp-2">
                {issue.title}
            </h4>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                     <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-tighter ${getPriorityColor(issue.priority)}`}>
                        {issue.priority}
                    </span>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-300">
                        <MessageSquare size={12} /> 3
                    </div>
                </div>
                
                <div className="w-7 h-7 rounded-xl bg-slate-900 border-2 border-white text-white flex items-center justify-center text-[8px] font-black">
                    JD
                </div>
            </div>
        </div>
    );
};

export default IssueCard;
