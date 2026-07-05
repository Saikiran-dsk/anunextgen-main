import { useMailStore } from '../store/mailStore';
import { 
  Reply, 
  ReplyAll, 
  Forward, 
  Trash2, 
  MoreVertical, 
  User, 
  Inbox, 
  ArrowLeft 
} from 'lucide-react';
import { format } from 'date-fns';

const MailView = () => {
    const { selectedMessage, setSelectedMessage } = useMailStore();

    if (!selectedMessage) {
        return (
            <div className="flex-1 bg-white flex flex-col items-center justify-center text-slate-400">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                    <Inbox className="w-8 h-8 text-slate-200" />
                </div>
                <p className="text-sm font-medium">Select a message to read</p>
                <p className="text-[11px] mt-1">Nothing selected</p>
            </div>
        );
    }

    return (
        <div className="flex-1 bg-white flex flex-col h-full overflow-hidden animate-in fade-in duration-300">
            {/* Toolbar */}
            <div className="h-16 border-b border-slate-100 flex items-center justify-between px-6 shrink-0">
                <div className="flex items-center gap-4">
                    <button 
                        className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 md:hidden"
                        onClick={() => setSelectedMessage(null)}
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1 bg-slate-50 rounded-lg p-1">
                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-600 transition-all">
                            <Reply className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-600 transition-all">
                            <ReplyAll className="w-4 h-4" />
                        </button>
                        <button className="p-2 hover:bg-white hover:shadow-sm rounded-md text-slate-600 transition-all">
                            <Forward className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
                    <button className="p-2 hover:bg-red-50 hover:text-red-600 rounded-lg text-slate-500 transition-all">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
                
                <div className="flex items-center gap-2">
                    <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
                        <MoreVertical className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8 lg:p-12">
                <div className="max-w-3xl mx-auto space-y-8">
                    {/* Header */}
                    <header className="space-y-6">
                        <h1 className="text-2xl font-bold text-slate-900 tracking-tight leading-snug">
                            {selectedMessage.subject}
                        </h1>
                        
                        <div className="flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-600/10 text-blue-600 rounded-full flex items-center justify-center font-bold text-lg border border-blue-600/10">
                                    {(selectedMessage.fromName || selectedMessage.fromEmail).charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-slate-900">{selectedMessage.fromName || 'External User'}</span>
                                        <span className="text-xs text-slate-400 font-medium tracking-tight">&lt;{selectedMessage.fromEmail}&gt;</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
                                        <span>to me</span>
                                        <ChevronDown className="w-3 h-3 cursor-pointer opacity-0 group-hover:opacity-100" />
                                    </div>
                                </div>
                            </div>
                            <time className="text-xs text-slate-400 font-medium">
                                {format(new Date(selectedMessage.receivedAt), 'MMM dd, yyyy, HH:mm')}
                            </time>
                        </div>
                    </header>

                    {/* Body */}
                    <article className="prose prose-slate max-w-none">
                        <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                            {selectedMessage.body}
                        </div>
                    </article>

                    {/* Simple Quick Reply Box */}
                    <div className="pt-12">
                        <div className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex items-center justify-between cursor-pointer hover:border-blue-400 transition-colors group">
                            <span className="text-sm text-slate-400 font-medium">Click here to <span className="text-blue-600 font-bold group-hover:underline">Reply</span> or <span className="text-blue-600 font-bold group-hover:underline">Forward</span></span>
                            <div className="flex items-center gap-2">
                                <Reply className="w-4 h-4 text-slate-300" />
                                <Forward className="w-4 h-4 text-slate-300" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

// Helper for chevron in local scope
const ChevronDown = ({ className }: { className?: string }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width="24" height="24" viewBox="0 0 24 24" 
        fill="none" stroke="currentColor" strokeWidth="2" 
        strokeLinecap="round" strokeLinejoin="round" 
        className={className}
    >
        <path d="m6 9 6 6 6-6"/>
    </svg>
);

export default MailView;
