import React from 'react';
import { useCalendarStore } from '../store/calendarStore';
import { ChevronLeft, ChevronRight, Search, Plus, Calendar as CalendarIcon, Filter, Layers, Users } from 'lucide-react';
import { format, addMonths, subMonths, startOfToday } from 'date-fns';

const CalendarToolbar = () => {
    const { currentDate, setCurrentDate, view, setView, setIsEventModalOpen } = useCalendarStore();

    return (
        <div className="h-20 px-8 flex items-center justify-between border-b border-slate-100 bg-white shrink-0">
            <div className="flex items-center gap-8">
                <div className="flex items-center gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center shadow-lg shadow-blue-600/20">
                        <CalendarIcon size={20} />
                    </div>
                    <h1 className="text-lg font-black text-slate-900 tracking-tight">AnuCalendar</h1>
                </div>

                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setCurrentDate(startOfToday())}
                        className="px-5 py-2.5 bg-slate-50 text-slate-800 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-100 transition-all border border-slate-100"
                    >
                        Today
                    </button>
                    <div className="flex items-center gap-1">
                        <button 
                            onClick={() => setCurrentDate(subMonths(currentDate, 1))}
                            className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <button 
                            onClick={() => setCurrentDate(addMonths(currentDate, 1))}
                            className="p-2.5 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                    <h2 className="text-sm font-black text-slate-800 min-w-[140px]">
                        {format(currentDate, 'MMMM yyyy')}
                    </h2>
                </div>
            </div>

            <div className="flex items-center gap-6">
                <div className="flex items-center bg-slate-50 p-1.5 rounded-[20px] border border-slate-100">
                    <button 
                        onClick={() => setView('DAY')}
                        className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            view === 'DAY' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        Day
                    </button>
                    <button 
                        onClick={() => setView('WEEK')}
                        className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            view === 'WEEK' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        Week
                    </button>
                    <button 
                        onClick={() => setView('MONTH')}
                        className={`px-6 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                            view === 'MONTH' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                        }`}
                    >
                        Month
                    </button>
                </div>

                <div className="h-6 w-[1px] bg-slate-100" />

                <button 
                    onClick={() => setIsEventModalOpen(true)}
                    className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-3xl hover:bg-black transition-all shadow-xl shadow-slate-200"
                >
                    <Plus size={16} /> Create Event
                </button>
            </div>
        </div>
    );
};

export default CalendarToolbar;
