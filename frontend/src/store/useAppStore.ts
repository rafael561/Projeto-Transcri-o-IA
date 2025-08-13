import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface Theme {
  mode: 'light' | 'dark' | 'system';
  primaryColor: string;
}

interface UserSettings {
  language: 'pt-BR' | 'en-US';
  notifications: boolean;
  autoRefresh: boolean;
  itemsPerPage: number;
  theme: Theme;
}

interface AppState {
  // UI State
  sidebarOpen: boolean;
  loading: boolean;
  error: string | null;
  
  // User Settings
  settings: UserSettings;
  
  // Current user (if auth is implemented later)
  user: any | null;
  
  // Actions
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  setUser: (user: any) => void;
  logout: () => void;
}

const defaultSettings: UserSettings = {
  language: 'pt-BR',
  notifications: true,
  autoRefresh: true,
  itemsPerPage: 20,
  theme: {
    mode: 'system',
    primaryColor: '#3b82f6',
  },
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state
      sidebarOpen: true,
      loading: false,
      error: null,
      settings: defaultSettings,
      user: null,

      // Actions
      setSidebarOpen: (open: boolean) => 
        set({ sidebarOpen: open }),

      toggleSidebar: () => 
        set(state => ({ sidebarOpen: !state.sidebarOpen })),

      setLoading: (loading: boolean) => 
        set({ loading }),

      setError: (error: string | null) => 
        set({ error }),

      clearError: () => 
        set({ error: null }),

      updateSettings: (newSettings: Partial<UserSettings>) => 
        set(state => ({
          settings: { ...state.settings, ...newSettings }
        })),

      setUser: (user: any) => 
        set({ user }),

      logout: () => 
        set({ user: null }),
    }),
    {
      name: 'app-store',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        settings: state.settings,
        user: state.user,
      }),
    }
  )
);

// Selectors for better performance
export const useAppSettings = () => useAppStore(state => state.settings);
export const useSidebarOpen = () => useAppStore(state => state.sidebarOpen);
export const useAppLoading = () => useAppStore(state => state.loading);
export const useAppError = () => useAppStore(state => state.error);
export const useCurrentUser = () => useAppStore(state => state.user);
