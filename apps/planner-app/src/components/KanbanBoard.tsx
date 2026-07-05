import React from 'react';
import { usePlannerStore } from '../store/plannerStore';
import { DndContext, closestCorners, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import KanbanColumn from './KanbanColumn';

const KanbanBoard = () => {
    const { issues, updateIssueStatus } = usePlannerStore();
    
    const columns = [
        { id: 'TODO', title: 'To Do' },
        { id: 'IN_PROGRESS', title: 'In Progress' },
        { id: 'REVIEW', title: 'Review' },
        { id: 'DONE', title: 'Done' }
    ];

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor)
    );

    const onDragEnd = (event: any) => {
        const { active, over } = event;
        if (!over) return;

        const issueId = active.id;
        const newStatus = over.id; // Correct if over a column, needs more logic for card-over-card

        if (columns.some(col => col.id === newStatus)) {
            updateIssueStatus(issueId, newStatus);
        }
    };

    return (
        <DndContext 
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragEnd={onDragEnd}
        >
            <div className="flex-1 flex gap-6 p-8 overflow-x-auto bg-[#f8fafc] custom-scrollbar">
                {columns.map(column => (
                    <KanbanColumn 
                        key={column.id}
                        id={column.id}
                        title={column.title}
                        issues={issues.filter(i => i.status === column.id)}
                    />
                ))}
            </div>
        </DndContext>
    );
};

export default KanbanBoard;
