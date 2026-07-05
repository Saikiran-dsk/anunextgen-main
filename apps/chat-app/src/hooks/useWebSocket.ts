import { useEffect, useRef } from 'react';
import { useChatStore } from '../store/chatStore';

export const useWebSocket = (channelId: number | null) => {
    const { addMessage, setTypingUsers } = useChatStore();
    const socketRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (!channelId) return;

        // In a real app, this would use a library like @stomp/stompjs
        // For this implementation, we'll simulate the WebSocket connection
        console.log(`[WebSocket] Connecting to channel ${channelId}...`);

        const simulateIncomingMessage = () => {
             const mockMsg = {
                id: Date.now(),
                channelId,
                senderId: 'Sarah Chen',
                content: 'Just checked the latest docs. Looks good! 🚀',
                createdAt: new Date().toISOString()
            };
            addMessage(mockMsg);
        };

        const timeout = setTimeout(simulateIncomingMessage, 3000);

        return () => {
            clearTimeout(timeout);
            console.log(`[WebSocket] Disconnecting from channel ${channelId}`);
        };
    }, [channelId, addMessage]);

    const sendMessage = (content: string) => {
        if (!channelId) return;
        
        const newMessage = {
            id: Date.now(),
            channelId,
            senderId: 'Me',
            content,
            createdAt: new Date().toISOString()
        };
        
        addMessage(newMessage);
        console.log(`[WebSocket] Sent message to channel ${channelId}:`, content);
    };

    return { sendMessage };
};
