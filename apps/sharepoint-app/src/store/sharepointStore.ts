import { create } from 'zustand';

export interface Workspace {
  id: number;
  name: string;
  ownerId: string;
}

export interface Library {
  id: number;
  workspaceId: number;
  name: string;
}

export interface Document {
  id: number;
  libraryId: number;
  name: string;
  storageKey: string;
  updatedAt: string;
}

interface SharePointState {
  workspaces: Workspace[];
  currentWorkspaceId: number | null;
  libraries: Library[];
  currentLibraryId: number | null;
  documents: Document[];
  
  setWorkspaces: (workspaces: Workspace[]) => void;
  setCurrentWorkspaceId: (id: number | null) => void;
  setLibraries: (libraries: Library[]) => void;
  setCurrentLibraryId: (id: number | null) => void;
  setDocuments: (documents: Document[]) => void;
}

export const useSharePointStore = create<SharePointState>((set) => ({
  workspaces: [],
  currentWorkspaceId: null,
  libraries: [],
  currentLibraryId: null,
  documents: [],
  
  setWorkspaces: (workspaces) => set({ workspaces }),
  setCurrentWorkspaceId: (currentWorkspaceId) => set({ currentWorkspaceId, currentLibraryId: null, documents: [] }),
  setLibraries: (libraries) => set({ libraries }),
  setCurrentLibraryId: (currentLibraryId) => set({ currentLibraryId }),
  setDocuments: (documents) => set({ documents }),
}));
