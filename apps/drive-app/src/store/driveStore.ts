import { create } from 'zustand';

export interface DriveFile {
  id: number;
  name: string;
  folderId: number | null;
  storageKey: string;
  size: number;
  mimeType: string;
  createdAt: string;
}

export interface Folder {
  id: number;
  name: string;
  parentId: number | null;
}

interface DriveState {
  currentFolderId: number | null;
  files: DriveFile[];
  folders: Folder[];
  
  setCurrentFolderId: (id: number | null) => void;
  setFiles: (files: DriveFile[]) => void;
  setFolders: (folders: Folder[]) => void;
}

export const useDriveStore = create<DriveState>((set) => ({
  currentFolderId: null,
  files: [],
  folders: [],
  
  setCurrentFolderId: (currentFolderId) => set({ currentFolderId }),
  setFiles: (files) => set({ files }),
  setFolders: (folders) => set({ folders }),
}));
