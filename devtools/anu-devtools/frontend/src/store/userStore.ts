import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserPreferences {
  theme: 'light' | 'dark' | 'high-contrast';
  fontSize: number;
  isSidebarCollapsed: boolean;
  recentTools: string[];
  favorites: string[];
  defaultToolOptions: Record<string, any>;
}

interface UserState {
  // User Info
  user: {
    id: string;
    email: string;
    name: string;
    tenantId: string;
    roles: string[];
    permissions: string[];
  } | null;
  
  // Preferences
  preferences: UserPreferences;
  
  // Authentication
  isAuthenticated: boolean;
  token: string | null;
  
  // Actions
  setUser: (user: any) => void;
  setToken: (token: string | null) => void;
  setAuthenticated: (authenticated: boolean) => void;
  logout: () => void;
  
  // Preferences Actions
  setTheme: (theme: 'light' | 'dark' | 'high-contrast') => void;
  setFontSize: (fontSize: number) => void;
  toggleSidebar: () => void;
  addRecentTool: (toolId: string) => void;
  toggleFavorite: (toolId: string) => void;
  setDefaultToolOptions: (toolId: string, options: any) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      // Initial State
      user: null,
      preferences: {
        theme: 'dark',
        fontSize: 14,
        isSidebarCollapsed: false,
        recentTools: [],
        favorites: [],
        defaultToolOptions: {},
      },
      isAuthenticated: false,
      token: null,

      // Actions
      setUser: (user) => set({ user }),
      setToken: (token) => set({ token }),
      setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
      logout: () => set({
        user: null,
        isAuthenticated: false,
        token: null,
        preferences: {
          theme: 'dark',
          fontSize: 14,
          isSidebarCollapsed: false,
          recentTools: [],
          favorites: [],
          defaultToolOptions: {},
        }
      }),

      // Preferences Actions
      setTheme: (theme) => set((state) => ({
        preferences: { ...state.preferences, theme }
      })),
      
      setFontSize: (fontSize) => set((state) => ({
        preferences: { ...state.preferences, fontSize }
      })),
      
      toggleSidebar: () => set((state) => ({
        preferences: { ...state.preferences, isSidebarCollapsed: !state.preferences.isSidebarCollapsed }
      })),
      
      addRecentTool: (toolId) => {
        const state = get();
        const recentTools = state.preferences.recentTools.filter(id => id !== toolId);
        recentTools.unshift(toolId);
        if (recentTools.length > 10) {
          recentTools.pop();
        }
        set((state) => ({
          preferences: { ...state.preferences, recentTools }
        }));
      },
      
      toggleFavorite: (toolId) => {
        const state = get();
        const favorites = state.preferences.favorites;
        const isFavorite = favorites.includes(toolId);
        const newFavorites = isFavorite 
          ? favorites.filter(id => id !== toolId)
          : [...favorites, toolId];
        
        set((state) => ({
          preferences: { ...state.preferences, favorites: newFavorites }
        }));
      },
      
      setDefaultToolOptions: (toolId, options) => {
        set((state) => ({
          preferences: {
            ...state.preferences,
            defaultToolOptions: {
              ...state.preferences.defaultToolOptions,
              [toolId]: options
            }
          }
        }));
      },
    }),
    {
      name: 'anu-devtools-user',
      partialize: (state) => ({
        preferences: state.preferences,
        isAuthenticated: state.isAuthenticated,
        token: state.token,
        user: state.user,
      }),
    }
  )
);