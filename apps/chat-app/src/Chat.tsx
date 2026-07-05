import React, { useEffect } from 'react';
import ChatSidebar from './components/ChatSidebar';
import ChatWindow from './components/ChatWindow';
import { useChatStore } from './store/chatStore';
import { useWebSocket } from './hooks/useWebSocket';

const ChatPage = () => {
    const { activeChannelId, channels, setChannels, messages } = useChatStore();
    const { sendMessage } = useWebSocket(activeChannelId);

    useEffect(() => {
        // Mock initial channels
        setChannels([
            { id: 1, name: 'general', isPrivate: false },
            { id: 2, name: 'engineering', isPrivate: false },
            { id: 3, name: 'product-design', isPrivate: true },
            { id: 4, name: 'marketing-sync', isPrivate: false },
        ]);
    }, [setChannels]);

    const activeChannel = channels.find(c => c.id === activeChannelId);

    return (
        <div className="flex h-screen bg-transparent overflow-hidden text-slate-300 font-sans selection:bg-primary/20 selection:text-primary">
            <ChatSidebar />
            <ChatWindow 
                channel={activeChannel} 
                messages={messages.filter(m => m.channelId === activeChannelId)}
                typingUsers={[]} // Mocked
            />
            
            {/* Thread Panel Placeholder */}
            <div className="w-0 border-l border-white/5 bg-white/[0.01] backdrop-blur-xl transition-all overflow-hidden relative">
                <div className="w-[400px] h-full flex flex-col p-8">
                    <h3 className="text-sm font-black text-white mb-6 uppercase tracking-widest opacity-80">Thread</h3>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;
