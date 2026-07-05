import { create } from 'zustand';

export interface EditorFile {
  id: string;
  name: string;
  language: string;
  content: string;
  isDirty?: boolean;
}

export interface EditorTab {
  id: string;
  fileId: string;
  name: string;
  isActive: boolean;
}

interface EditorState {
  tabs: EditorTab[];
  activeTabId: string | null;
  files: EditorFile[];
  recentFiles: any[];
  
  // Actions
  openFile: (file: EditorFile) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  setRecentFiles: (files: any[]) => void;
  reorderTabs: (startIndex: number, endIndex: number) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  tabs: [],
  activeTabId: null,
  files: [],
  recentFiles: [],

  openFile: (file) => set((state) => {
    const existingTab = state.tabs.find(t => t.fileId === file.id);
    if (existingTab) {
      return { 
        activeTabId: existingTab.id,
        tabs: state.tabs.map(t => ({ ...t, isActive: t.id === existingTab.id }))
      };
    }

    const tabId = Math.random().toString(36).substring(7);
    const newTab: EditorTab = { id: tabId, fileId: file.id, name: file.name, isActive: true };
    
    return {
      files: [...state.files, file],
      tabs: [...state.tabs.map(t => ({ ...t, isActive: false })), newTab],
      activeTabId: tabId
    };
  }),

  closeTab: (id) => set((state) => {
    const newTabs = state.tabs.filter(t => t.id !== id);
    const closedTab = state.tabs.find(t => t.id === id);
    let nextActiveId = state.activeTabId;
    
    if (state.activeTabId === id) {
      nextActiveId = newTabs.length > 0 ? newTabs[newTabs.length - 1].id : null;
    }

    const remainingFiles = state.files.filter(f => 
      newTabs.some(t => t.fileId === f.id)
    );

    return {
      tabs: newTabs.map(t => ({ ...t, isActive: t.id === nextActiveId })),
      activeTabId: nextActiveId,
      files: remainingFiles
    };
  }),

  setActiveTab: (id) => set((state) => ({
    tabs: state.tabs.map(t => ({ ...t, isActive: t.id === id })),
    activeTabId: id
  })),

  updateFileContent: (fileId, content) => set((state) => ({
    files: state.files.map(f => f.id === fileId ? { ...f, content, isDirty: true } : f)
  })),

  setRecentFiles: (files) => set({ recentFiles: files }),

  reorderTabs: (startIndex, endIndex) => set((state) => {
    const result = Array.from(state.tabs);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return { tabs: result };
  })
}));
