import React, { useEffect } from 'react';
import CalendarToolbar from './components/CalendarToolbar';
import CalendarView from './components/CalendarView';
import { useCalendarStore } from './store/calendarStore';

const CalendarPage = () => {
    const { setEvents } = useCalendarStore();

    useEffect(() => {
        // Mock individual events
        const now = new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(now.getDate() + 1);

        setEvents([
            {
                id: 1,
                title: 'Design Sync: AnuMail UI',
                description: 'Final review of the mail application frontend components.',
                startTime: new Date(now.setHours(10, 0)).toISOString(),
                endTime: new Date(now.setHours(11, 0)).toISOString(),
                location: 'Conference Room A',
                meetingId: 'meet-123'
            },
            {
                id: 2,
                title: 'Weekly Standup',
                description: 'Engineering team weekly status update.',
                startTime: new Date(now.setHours(9, 30)).toISOString(),
                endTime: new Date(now.setHours(10, 0)).toISOString(),
                location: 'Virtual',
                meetingId: 'meet-sync'
            },
            {
                id: 3,
                title: 'Product Roadmap Review',
                description: 'Planning the next phase of AnuNextGen features.',
                startTime: new Date(tomorrow.setHours(14, 0)).toISOString(),
                endTime: new Date(tomorrow.setHours(16, 0)).toISOString(),
                location: 'Executive Boardroom',
            }
        ]);
    }, [setEvents]);

    return (
        <div className="flex h-screen flex-col bg-white overflow-hidden text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-700">
            <CalendarToolbar />
            <div className="flex-1 flex overflow-hidden">
                {/* Fixed sidebar for calendars */}
                <div className="w-80 border-r border-slate-100 p-8 hidden lg:block overflow-y-auto custom-scrollbar">
                   <div className="mb-10">
                        <button className="w-full flex items-center justify-between p-3 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-all group">
                             <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-500 flex items-center justify-center">
                                    <Users size={14} />
                                 </div>
                                 <span className="text-[10px] font-black uppercase tracking-widest text-slate-800">Team Calendar</span>
                             </div>
                             <ChevronDown size={14} className="text-slate-300" />
                        </button>
                   </div>

                   <div className="space-y-6">
                        <div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">My Calendars</h3>
                            <div className="space-y-3">
                                <CalendarToggle label="Personal" color="bg-blue-600" />
                                <CalendarToggle label="Work" color="bg-indigo-600" />
                                <CalendarToggle label="Reminders" color="bg-amber-600" />
                            </div>
                        </div>

                        <div>
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6">Upcoming</h3>
                            <div className="space-y-4">
                                <UpcomingEvent title="AnuMail Design" time="10:00 AM" />
                                <UpcomingEvent title="Standup" time="9:30 AM" />
                            </div>
                        </div>
                   </div>
                </div>
                <CalendarView />
            </div>
        </div>
    );
};

const CalendarToggle = ({ label, color }: any) => (
    <div className="flex items-center justify-between p-1">
        <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${color}`} />
            <span className="text-xs font-bold text-slate-600">{label}</span>
        </div>
        <div className="w-9 h-5 rounded-full bg-slate-100 flex items-center px-1">
            <div className="w-3 h-3 rounded-full bg-white shadow-sm" />
        </div>
    </div>
);

const UpcomingEvent = ({ title, time }: any) => (
    <div className="p-4 border border-slate-50 rounded-2xl bg-slate-50/50">
        <p className="text-[10px] font-black text-slate-900 mb-1">{title}</p>
        <p className="text-[9px] font-bold text-slate-400 tabular-nums">{time} Today</p>
    </div>
);

export default CalendarPage;
import { ChevronDown, Users } from 'lucide-react';
