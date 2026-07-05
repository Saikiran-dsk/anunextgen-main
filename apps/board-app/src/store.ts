import { create } from 'zustand';
import { WhiteboardState, BoardSummary } from './types';


const INITIAL_STATE = {
  activeBoardId: null as string | null,
  activeBoardName: 'Untitled Board',
  isSaving: false,
  isLoading: false,
  boards: [] as BoardSummary[],
  excalidrawElements: [] as any[],
  appState: {} as any,
  files: {} as any,
};

export const useWhiteboardStore = create<WhiteboardState>((set, get) => ({
  ...INITIAL_STATE,

  setExcalidrawState: (elements, appState, files) => set({ 
    excalidrawElements: elements, 
    appState, 
    files: files || get().files 
  }),

  setActiveBoardName: (name: string) => set({ activeBoardName: name }),

  setBoards: (boards) => set({ boards }),
  
  setActiveBoard: (id, name, data) => {
    if (data) {
      set({ 
        activeBoardId: id, 
        activeBoardName: name,
        excalidrawElements: data.elements || [],
        appState: data.appState || {},
        files: data.files || {},
      });
    } else {
      set({ 
        activeBoardId: id, 
        activeBoardName: name,
        excalidrawElements: [],
        appState: {},
        files: {},
      });
    }
  },

  deleteBoard: async (id) => {
    const { activeBoardId } = get();
    if (activeBoardId === id) {
      set({ 
        activeBoardId: null, 
        activeBoardName: 'Untitled Board',
        excalidrawElements: [],
        appState: {},
        files: {}
      });
    }
  },

  setSaving: (isSaving) => set({ isSaving }),
  setLoading: (isLoading) => set({ isLoading }),
}));
