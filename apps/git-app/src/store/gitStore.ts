import { create } from 'zustand';

interface Repository {
  id: number;
  name: string;
  ownerId: string;
  status: string;
  createdAt: string;
}

interface GitState {
  repositories: Repository[];
  activeRepoId: number | null;
  currentPath: string;
  isImportWizardOpen: boolean;

  setRepositories: (repositories: Repository[]) => void;
  setActiveRepoId: (id: number | null) => void;
  setCurrentPath: (path: string) => void;
  setIsImportWizardOpen: (isOpen: boolean) => void;
}

export const useGitStore = create<GitState>((set) => ({
  repositories: [],
  activeRepoId: null,
  currentPath: '/',
  isImportWizardOpen: false,

  setRepositories: (repositories) => set({ repositories }),
  setActiveRepoId: (activeRepoId) => set({ activeRepoId }),
  setCurrentPath: (currentPath) => set({ currentPath }),
  setIsImportWizardOpen: (isImportWizardOpen) => set({ isImportWizardOpen }),
}));
