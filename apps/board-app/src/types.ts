// Simplified tools as Excalidraw handles most internally
export type Tool = 'select' | 'pen' | 'rect' | 'circle' | 'arrow' | 'line' | 'diamond' | 'text' | 'eraser';

export interface Point {
  x: number;
  y: number;
}

export interface BoardSummary {
  id: string;
  name: string;
  updatedAt: string;
}

export interface WhiteboardState {
  // Board Info
  activeBoardId: string | null;
  activeBoardName: string;
  isSaving: boolean;
  isLoading: boolean;
  boards: BoardSummary[];

  // Excalidraw Canvas State
  excalidrawElements: any[];
  appState: any;
  files: any;
  
  // Actions
  setExcalidrawState: (elements: any[], appState: any, files?: any) => void;
  setActiveBoardName: (name: string) => void;
  
  // Persistence Actions
  setBoards: (boards: BoardSummary[]) => void;
  setActiveBoard: (id: string | null, name: string, data?: any) => void;
  setSaving: (saving: boolean) => void;
  setLoading: (loading: boolean) => void;
  deleteBoard: (id: string) => Promise<void>;
}
