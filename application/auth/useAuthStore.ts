import { create } from "zustand";
import { User } from "../../domain/auth/User.ts";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  init: (getSessionFn: () => Promise<User | null>) => Promise<void>;
  login: (loginFn: () => Promise<User>) => Promise<void>;
  logout: (logoutFn: () => Promise<void>) => Promise<void>;
  register: (CreateFn: () => Promise<User>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,
  init: async (getSessionFn) => {
    const user = await getSessionFn();
    set({ user, isInitialized: true });
  },
  login: async (loginFn) => {
    set({ isLoading: true, error: null });
    try {
      const user = await loginFn();
      set({ user, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },
  logout: async (logoutFn) => {
    await logoutFn();
    set({ user: null, error: null });
  },
  register: async (CreateFn) => {
    set({ isLoading: true, error: null });
    try {
      const user = await CreateFn();
      set({ user, isLoading: false });
    } catch (e) {
      set({ error: (e as Error).message, isLoading: false });
    }
  },
}));
