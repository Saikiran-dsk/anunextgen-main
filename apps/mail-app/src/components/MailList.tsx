import { useMailStore } from '../store/mailStore';
import { Search, Filter, RotateCcw, ChevronDown, CheckCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const MailList = () => {
  const { messages, selectedMessage, setSelectedMessage } = useMailStore();

  return (
    <div className="w-96 border-r border-slate-200 flex flex-col h-full bg-white">
      <div className="p-4 border-b border-slate-200 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search mail..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all"
          />
        </div>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 rounded-lg text-xs font-semibold text-slate-600">
              Newest
              <ChevronDown className="w-3 h-3" />
            </button>
          </div>
          <button className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {messages.map((msg) => (
          <div 
            key={msg.id}
            onClick={() => setSelectedMessage(msg)}
            className={`p-4 cursor-pointer hover:bg-slate-50 transition-colors relative group ${
              selectedMessage?.id === msg.id ? 'bg-blue-50/50' : ''
            }`}
          >
            {!msg.isRead && (
              <div className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 bg-blue-600 rounded-full shadow-lg shadow-blue-500/40"></div>
            )}
            
            <div className="flex items-center justify-between mb-1">
              <span className={`text-sm truncate pr-4 ${!msg.isRead ? 'font-bold text-slate-900' : 'text-slate-600'}`}>
                {msg.fromName || msg.fromEmail}
              </span>
              <span className="text-[10px] text-slate-400 whitespace-nowrap font-medium">
                {format(new Date(msg.receivedAt), 'HH:mm')}
              </span>
            </div>
            
            <h4 className={`text-xs truncate mb-1 pr-6 ${!msg.isRead ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>
              {msg.subject}
            </h4>
            
            <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
              {msg.body}
            </p>
            
            <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="bg-white border border-slate-200 rounded-md p-1.5 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5 text-slate-400 hover:text-green-500" />
              </div>
            </div>
          </div>
        ))}
        {messages.length === 0 && (
          <div className="p-8 text-center space-y-2">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
              <Inbox className="w-6 h-6 text-slate-300" />
            </div>
            <p className="text-xs text-slate-500 font-medium">No messages found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MailList;
