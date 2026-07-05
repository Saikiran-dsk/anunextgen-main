import { create } from 'zustand';
import { ToolCategory, Tool, ToolExecutionResult } from '../types/tool';

interface ToolState {
  // Tool Data
  categories: ToolCategory[];
  tools: Record<string, Tool>;
  isLoading: boolean;
  error: string | null;
  
  // Execution State
  executionHistory: ToolExecutionResult[];
  isExecuting: boolean;
  
  // Actions
  setCategories: (categories: ToolCategory[]) => void;
  setTools: (tools: Record<string, Tool>) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Execution Actions
  executeTool: (toolId: string, input: any, options: any) => Promise<ToolExecutionResult>;
  addToHistory: (result: ToolExecutionResult) => void;
  clearHistory: () => void;
  
  // Tool Management
  getTool: (toolId: string) => Tool | undefined;
  getToolsByCategory: (categoryId: string) => Tool[];
  searchTools: (query: string) => Tool[];
  getFavoriteTools: () => Tool[];
  getRecentTools: () => Tool[];
}

export const useToolStore = create<ToolState>((set, get) => ({
  // Initial State
  categories: [],
  tools: {},
  isLoading: false,
  error: null,
  executionHistory: [],
  isExecuting: false,

  // Actions
  setCategories: (categories) => set({ categories }),
  setTools: (tools) => set({ tools }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Execution Actions
  executeTool: async (toolId: string, input: any, options: any) => {
    set({ isExecuting: true, error: null });
    
    try {
      const tool = get().tools[toolId];
      if (!tool) {
        throw new Error(`Tool ${toolId} not found`);
      }

      // Simulate API call for now - in real implementation this would call the backend
      const response = await fetch(`/api/v1/tools/${toolId}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'X-Tenant-ID': localStorage.getItem('tenantId') || '',
        },
        body: JSON.stringify({
          input,
          options,
          context: {
            userId: localStorage.getItem('userId'),
            sessionId: localStorage.getItem('sessionId'),
          }
        }),
      });

      if (!response.ok) {
        throw new Error(`Tool execution failed: ${response.statusText}`);
      }

      const result = await response.json();
      set((state) => ({
        executionHistory: [...state.executionHistory, result],
        isExecuting: false,
      }));

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Tool execution failed';
      set({ error: errorMessage, isExecuting: false });
      throw error;
    }
  },

  addToHistory: (result) => set((state) => ({
    executionHistory: [result, ...state.executionHistory.slice(0, 99)] // Keep last 100
  })),

  clearHistory: () => set({ executionHistory: [] }),

  // Tool Management
  getTool: (toolId) => get().tools[toolId],
  
  getToolsByCategory: (categoryId) => {
    const state = get();
    return Object.values(state.tools).filter(tool => tool.category === categoryId);
  },

  searchTools: (query) => {
    const state = get();
    const q = query.toLowerCase();
    return Object.values(state.tools).filter(tool => 
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.tags.some(tag => tag.toLowerCase().includes(q))
    );
  },

  getFavoriteTools: () => {
    const state = get();
    const favorites = state.categories.flatMap(cat => 
      state.tools[cat.id]?.filter(tool => tool.isFavorite) || []
    );
    return favorites;
  },

  getRecentTools: () => {
    const state = get();
    const recentToolIds = state.executionHistory
      .slice(0, 10)
      .map(result => result.toolId)
      .filter((id, index, arr) => arr.indexOf(id) === index); // Remove duplicates
    
    return recentToolIds.map(id => state.tools[id]).filter(Boolean);
  },
}));