import { useMailStore } from '../store/mailStore';
import { 
  Inbox, 
  Send, 
  File, 
  Trash2, 
  AlertCircle, 
  Archive, 
  Plus, 
  ShieldCheck, 
  Settings 
} from 'lucide-react';

const MailSidebar = () => {
  const { selectedFolder, setSelectedFolder, setComposing } = useMailStore();

  const menuItems = [
    { id: 'INBOX', label: 'Inbox', icon: <Inbox className="w-4 h-4" /> },
    { id: 'Sent', label: 'Sent', icon: <Send className="w-4 h-4" /> },
    { id: 'Drafts', label: 'Drafts', icon: <File className="w-4 h-4" /> },
    { id: 'Trash', label: 'Trash', icon: <Trash2 className="w-4 h-4" /> },
    { id: 'Spam', label: 'Spam', icon: <AlertCircle className="w-4 h-4" /> },
    { id: 'Archive', label: 'Archive', icon: <Archive className="w-4 h-4" /> },
  ];

  return (
    <div className="w-64 border-r border-slate-200 h-full flex flex-col bg-slate-50">
      <div className="p-6">
        <button 
          className="w-full bg-slate-900 text-white py-3 rounded-xl flex items-center justify-center gap-2 font-semibold shadow-lg hover:bg-slate-800 transition-all active:scale-95"
          onClick={() => setComposing(true)}
        >
          <Plus className="w-5 h-5" />
          Compose
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelectedFolder(item.id)}
            className={`w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm transition-colors ${
              selectedFolder === item.id 
              ? 'bg-blue-50 text-blue-700 font-semibold' 
              : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3">
              {item.icon}
              {item.label}
            </div>
            {item.id === 'INBOX' && (
              <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">12</span>
            )}
          </button>
        ))}
        
        <div className="pt-6 pb-2">
          <p className="px-4 text-[11px] font-bold text-slate-400 uppercase tracking-wider">Administration</p>
        </div>
        
        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors">
          <ShieldCheck className="w-4 h-4" />
          Mailbox Admin
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm text-slate-600 hover:bg-slate-100 transition-colors">
          <Settings className="w-4 h-4" />
          Settings
        </button>
      </nav>
      
      <div className="p-4 border-t border-slate-200">
        <div className="bg-blue-600/5 rounded-xl p-4 border border-blue-600/10">
          <div className="flex items-center justify-between text-[11px] text-blue-700 font-bold mb-2">
            <span>STORAGE</span>
            <span>45%</span>
          </div>
          <div className="h-1.5 w-full bg-blue-100 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 w-[45%] rounded-full"></div>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 font-medium">2.25 GB of 5 GB used</p>
        </div>
      </div>
    </div>
  );
};

export default MailSidebar;
