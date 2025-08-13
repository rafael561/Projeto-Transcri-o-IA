import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  avatar?: string;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: 'pt-BR' | 'en-US';
    timezone: string;
    notifications: {
      email: boolean;
      push: boolean;
      transcriptionComplete: boolean;
      analysisComplete: boolean;
      reportReady: boolean;
    };
  };
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface UserActions {
  login: (user: User, token: string) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  updatePreferences: (preferences: Partial<User['preferences']>) => void;
  setLoading: (loading: boolean) => void;
}

type UserState = AuthState & UserActions;

const initialState: AuthState = {
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: (user: User, token: string) => {
        localStorage.setItem('auth_token', token);
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      },

      logout: () => {
        localStorage.removeItem('auth_token');
        set(initialState);
      },

      updateUser: (updates: Partial<User>) => 
        set(state => ({
          user: state.user ? { ...state.user, ...updates } : null
        })),

      updatePreferences: (preferences: Partial<User['preferences']>) => 
        set(state => ({
          user: state.user ? {
            ...state.user,
            preferences: { ...state.user.preferences, ...preferences }
          } : null
        })),

      setLoading: (isLoading: boolean) => 
        set({ isLoading }),
    }),
    {
      name: 'user-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Selectors
export const useAuth = () => useUserStore(state => ({
  user: state.user,
  token: state.token,
  isAuthenticated: state.isAuthenticated,
  isLoading: state.isLoading,
}));

export const useUserPreferences = () => useUserStore(state => 
  state.user?.preferences || {
    theme: 'system' as const,
    language: 'pt-BR' as const,
    timezone: 'America/Sao_Paulo',
    notifications: {
      email: true,
      push: true,
      transcriptionComplete: true,
      analysisComplete: true,
      reportReady: true,
    },
  }
);

export const useUserPermissions = () => useUserStore(state => {
  const user = state.user;
  if (!user) return { canUpload: false, canAnalyze: false, canExport: false, canAdmin: false };
  
  return {
    canUpload: true,
    canAnalyze: true,
    canExport: true,
    canAdmin: user.role === 'admin',
  };
});

// Mock functions for development (remove when real auth is implemented)
export const mockLogin = () => {
  const mockUser: User = {
    id: 'mock-user-1',
    name: 'Usuário Teste',
    email: 'teste@enterprise.com',
    role: 'admin',
    preferences: {
      theme: 'system',
      language: 'pt-BR',
      timezone: 'America/Sao_Paulo',
      notifications: {
        email: true,
        push: true,
        transcriptionComplete: true,
        analysisComplete: true,
        reportReady: true,
      },
    },
  };
  
  const mockToken = 'mock-jwt-token';
  useUserStore.getState().login(mockUser, mockToken);
};

export const mockLogout = () => {
  useUserStore.getState().logout();
};
