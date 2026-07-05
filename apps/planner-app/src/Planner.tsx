import PlannerSidebar from './components/PlannerSidebar';
import KanbanBoard from './components/KanbanBoard';
import IssueDetailsPanel from './components/IssueDetailsPanel';
import { usePlannerStore } from './store/plannerStore';
import { Plus, Search, Filter, Share2, MoreHorizontal } from 'lucide-react';

const PlannerPage = () => {
    const { setIssues, setIsIssuePanelOpen, setSelectedIssueId } = usePlannerStore();

    useEffect(() => {
        setIssues([
            { id: 1, title: 'Implement Module Federation for Planner', status: 'IN_PROGRESS', priority: 'HIGH', type: 'TASK' },
            { id: 2, title: 'Fix CSS collision in Glass Sidebar', status: 'TODO', priority: 'CRITICAL', type: 'BUG' },
            { id: 3, title: 'Create Sprint Velocity Report', status: 'TODO', priority: 'MEDIUM', type: 'STORY' },
            { id: 4, title: 'Update project dependencies to support React 19', status: 'DONE', priority: 'HIGH', type: 'TASK' },
            { id: 5, title: 'Designer feedback on Kanban card shadows', status: 'REVIEW', priority: 'LOW', type: 'STORY' },
            { id: 6, title: 'API performance optimization for bulk updates', status: 'IN_PROGRESS', priority: 'MEDIUM', type: 'TASK' },
        ]);
    }, [setIssues]);

    return (
        <div className="flex h-screen bg-white overflow-hidden text-slate-900 font-sans selection:bg-blue-100 selection:text-blue-700">
            <PlannerSidebar />
            
            <div className="flex-1 flex flex-col min-w-0">
                {/* Board Header */}
                <div className="h-24 px-10 flex items-center justify-between border-b border-slate-50 bg-white shrink-0">
                    <div className="flex items-center gap-6">
                        <h1 className="text-xl font-black text-slate-900 tracking-tight">Sprint Board</h1>
                        <div className="h-6 w-[1px] bg-slate-100" />
                        <div className="flex items-center -space-x-3">
                             {[1, 2, 3, 4].map(i => (
                                <div key={i} className="w-8 h-8 rounded-xl bg-slate-100 border-2 border-white flex items-center justify-center text-[10px] font-black text-slate-400">
                                    {String.fromCharCode(64 + i)}
                                </div>
                             ))}
                             <button className="w-8 h-8 rounded-xl bg-slate-50 border-2 border-white border-dashed flex items-center justify-center text-slate-300 hover:text-slate-600 transition-colors">
                                <Plus size={14} />
                             </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="relative">
                            <Search className="absolute left-4 top-3 text-slate-300" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search tasks..."
                                className="pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-50 rounded-2xl text-[11px] font-bold placeholder:text-slate-300 focus:outline-none focus:bg-white focus:border-blue-100 transition-all w-64"
                            />
                        </div>
                        <button className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"><Filter size={18} /></button>
                        <button className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100"><Share2 size={18} /></button>
                        <button className="flex items-center gap-2 px-6 py-2.5 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-black transition-all shadow-xl shadow-slate-200">
                            Complete Sprint
                        </button>
                    </div>
                </div>

                <KanbanBoard />
            </div>
            <IssueDetailsPanel />
        </div>
    );
};

export default PlannerPage;
