import { useState } from 'react';
import { useMailStore } from '../store/mailStore';
import { X, Minus, Maximize2, Send, Paperclip } from 'lucide-react';
import { mailApi } from '../api/mailApi';

const MailComposer = () => {
  const { composing, setComposing } = useMailStore();
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [isSending, setIsSending] = useState(false);

  if (!composing) return null;

  const handleSend = async () => {
    setIsSending(true);
    try {
      await mailApi.sendMessage({ to, subject, body });
      setComposing(false);
      setTo('');
      setSubject('');
      setBody('');
    } catch (error) {
      console.error('Failed to send email:', error);
      alert('Failed to send email. Please check console.');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-0 right-8 w-[600px] bg-white rounded-t-xl shadow-2xl border border-slate-200 z-50 flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
      <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between">
        <span className="text-sm font-semibold">New Message</span>
        <div className="flex items-center gap-3">
          <Minus className="w-4 h-4 cursor-pointer hover:text-blue-400" />
          <Maximize2 className="w-4 h-4 cursor-pointer hover:text-blue-400" />
          <X className="w-4 h-4 cursor-pointer hover:text-blue-400" onClick={() => setComposing(false)} />
        </div>
      </div>
      
      <div className="flex flex-col flex-1">
        <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2">
          <span className="text-sm text-slate-500 w-8">To</span>
          <input 
            type="text" 
            className="flex-1 outline-none text-sm py-1" 
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="px-4 py-2 border-b border-slate-100 flex items-center gap-2">
          <span className="text-sm text-slate-500 w-8">Sub</span>
          <input 
            type="text" 
            className="flex-1 outline-none text-sm py-1 font-medium" 
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
        </div>
        
        <textarea 
          className="flex-1 p-4 outline-none text-sm resize-none min-h-[300px]"
          placeholder="Write your message here..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        
        <div className="p-4 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className={`bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors ${isSending ? 'opacity-50 cursor-not-allowed' : ''}`}
              onClick={handleSend}
              disabled={isSending}
            >
              {isSending ? 'Sending...' : 'Send'}
              <Send className="w-4 h-4" />
            </button>
            <button className="text-slate-500 hover:text-slate-700 p-2 rounded-lg hover:bg-slate-50">
              <Paperclip className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MailComposer;
