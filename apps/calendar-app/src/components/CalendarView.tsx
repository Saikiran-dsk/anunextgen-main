import React from 'react';
import { useCalendarStore } from '../store/calendarStore';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addDays } from 'date-fns';

const CalendarView = () => {
    const { currentDate, events, setSelectedEventId, setIsEventModalOpen } = useCalendarStore();

    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const calendarDays = eachDayOfInterval({
        start: startDate,
        end: endDate
    });

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    return (
        <div className="flex-1 flex flex-col bg-white overflow-hidden">
            {/* Weekday Header */}
            <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/50">
                {weekDays.map(day => (
                    <div key={day} className="py-4 text-center">
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{day}</span>
                    </div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 grid grid-cols-7 border-l border-slate-100 overflow-y-auto custom-scrollbar">
                {calendarDays.map((date, i) => {
                    const dayEvents = events.filter(e => isSameDay(new Date(e.startTime), date));
                    const isToday = isSameDay(date, new Date());
                    const isCurrentMonth = isSameMonth(date, monthStart);

                    return (
                        <div 
                            key={i} 
                            className={`min-h-[140px] p-4 border-r border-b border-slate-100 transition-colors ${
                                !isCurrentMonth ? 'bg-slate-50/30' : 'hover:bg-slate-50/50'
                            }`}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <span className={`text-xs font-black tracking-tight ${
                                    isToday 
                                    ? 'w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/30' 
                                    : !isCurrentMonth ? 'text-slate-300' : 'text-slate-900'
                                }`}>
                                    {format(date, 'd')}
                                </span>
                            </div>

                            <div className="space-y-1.5">
                                {dayEvents.map(event => (
                                    <button
                                        key={event.id}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedEventId(event.id);
                                            setIsEventModalOpen(true);
                                        }}
                                        className="w-full text-left p-2.5 rounded-xl bg-white border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group"
                                    >
                                        <div className="w-1 h-3 rounded-full bg-blue-500 mb-1.5" />
                                        <p className="text-[10px] font-black text-slate-800 truncate leading-tight mb-0.5">
                                            {event.title}
                                        </p>
                                        <p className="text-[9px] font-bold text-slate-400 tabular-nums">
                                            {format(new Date(event.startTime), 'h:mm a')}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarView;
