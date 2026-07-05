import { create } from 'zustand';

interface Issue {
  id: number;
  title: string;
  description: string;
  status: string; // BACKLOG, TODO, IN_PROGRESS, REVIEW, DONE
  priority: string;
  type: string;
  assigneeId?: string;
  sprintId?: number;
}

interface Project {
  id: number;
  name: string;
}

interface PlannerState {
  projects: Project[];
  activeProjectId: number | null;
  issues: Issue[];
  selectedIssueId: number | null;
  isIssuePanelOpen: boolean;

  setProjects: (projects: Project[]) => void;
  setActiveProjectId: (id: number | null) => void;
  setIssues: (issues: Issue[]) => void;
  addIssue: (issue: Issue) => void;
  updateIssueStatus: (id: number, status: string) => void;
  setSelectedIssueId: (id: number | null) => void;
  setIsIssuePanelOpen: (isOpen: boolean) => void;
}

export const usePlannerStore = create<PlannerState>((set) => ({
  projects: [],
  activeProjectId: null,
  issues: [],
  selectedIssueId: null,
  isIssuePanelOpen: false,

  setProjects: (projects) => set({ projects }),
  setActiveProjectId: (activeProjectId) => set({ activeProjectId }),
  setIssues: (issues) => set({ issues }),
  addIssue: (issue) => set((state) => ({ issues: [...state.issues, issue] })),
  updateIssueStatus: (id, status) => set((state) => ({
    issues: state.issues.map(i => i.id === id ? { ...i, status } : i)
  })),
  setSelectedIssueId: (selectedIssueId) => set({ selectedIssueId }),
  setIsIssuePanelOpen: (isIssuePanelOpen) => set({ isIssuePanelOpen }),
}));
