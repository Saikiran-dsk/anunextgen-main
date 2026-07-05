import { create } from 'zustand';

interface Message {
  id: number;
  channelId: number;
  senderId: string;
  content: string;
  createdAt: string;
  parentMessageId?: number;
}

interface Channel {
  id: number;
  name: string;
  isPrivate: boolean;
}

interface ChatState {
  activeChannelId: number | null;
  channels: Channel[];
  messages: Message[];
  activeThreadId: number | null;
  typingUsers: string[];
  
  setActiveChannelId: (id: number | null) => void;
  setChannels: (channels: Channel[]) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setActiveThreadId: (id: number | null) => void;
  setTypingUsers: (users: string[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  activeChannelId: null,
  channels: [],
  messages: [],
  activeThreadId: null,
  typingUsers: [],

  setActiveChannelId: (activeChannelId) => set({ activeChannelId }),
  setChannels: (channels) => set({ channels }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ 
    messages: [...state.messages, message] 
  })),
  setActiveThreadId: (activeThreadId) => set({ activeThreadId }),
  setTypingUsers: (typingUsers) => set({ typingUsers }),
}));
