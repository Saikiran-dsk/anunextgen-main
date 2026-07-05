import { create } from 'zustand';

export const useMailStore = create((set) => ({
  selectedFolder: 'INBOX',
  selectedMessage: null,
  composing: false,
  replyingTo: null,
  folders: [],
  messages: [],
  unreadCounts: {},
  searchQuery: '',
  
  setSelectedFolder: (folder) => set({ selectedFolder: folder, selectedMessage: null }),
  setSelectedMessage: (message) => set({ selectedMessage: message }),
  setComposing: (isComposing) => set({ composing: isComposing }),
  setFolders: (folders) => set({ folders }),
  setMessages: (messages) => set({ messages }),
  setSearchQuery: (query) => set({ searchQuery: query }),
}));
