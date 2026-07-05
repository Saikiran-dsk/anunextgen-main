import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import IssueCard from './IssueCard';
import { MoreHorizontal, Plus } from 'lucide-react';

const KanbanColumn = ({ id, title, issues }: any) => {
    const { setNodeRef } = useDroppable({ id });

    return (
        <div className="flex flex-col w-80 shrink-0">
            {/* Column Header */}
            <div className="flex items-center justify-between mb-6 px-2">
                <div className="flex items-center gap-3">
                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-800">{title}</h3>
                    <span className="text-[10px] font-black text-slate-300 tabular-nums bg-white px-2 py-0.5 rounded-lg border border-slate-100">
                        {issues.length}
                    </span>
                </div>
                <div className="flex items-center gap-1">
                    <button className="p-1.5 text-slate-300 hover:text-slate-600 transition-colors"><Plus size={14} /></button>
                    <button className="p-1.5 text-slate-300 hover:text-slate-600 transition-colors"><MoreHorizontal size={14} /></button>
                </div>
            </div>

            {/* Droppable Area */}
            <div 
                ref={setNodeRef}
                className="flex-1 space-y-4 min-h-[500px]"
            >
                <SortableContext items={issues.map((i: any) => i.id)} strategy={verticalListSortingStrategy}>
                    {issues.map((issue: any) => (
                        <IssueCard key={issue.id} issue={issue} />
                    ))}
                </SortableContext>
                
                {/* Empty Placeholder if no issues */}
                {issues.length === 0 && (
                    <div className="h-32 rounded-3xl border-2 border-dashed border-slate-100 flex items-center justify-center">
                        <span className="text-[9px] font-black text-slate-200 uppercase tracking-widest">No Tasks</span>
                    </div>
                )}
            </div>
        </div>
    );
};

export default KanbanColumn;
