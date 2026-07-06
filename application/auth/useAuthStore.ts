import { ValidationError } from "@/domain/auth/ValidationError";
import { translateAuthError } from "@/infrastructure/auth/authErrorMessages";
import { create } from "zustand";
import { User } from "../../domain/auth/User";

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  init: (getSessionFn: () => Promise<User | null>) => Promise<void>;
  login: (loginFn: () => Promise<User>) => Promise<{ success: boolean }>;
  logout: (logoutFn: () => Promise<void>) => Promise<void>;
  register: (registerFn: () => Promise<User>) => Promise<{ success: boolean }>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isInitialized: false,
  error: null,
  init: async (getSessionFn) => {
    try {
      const user = await getSessionFn();
      set({ user, isInitialized: true });
    } catch {
      set({ user: null, isInitialized: true });
    }
  },
  login: async (loginFn) => {
    set({ isLoading: true, error: null });
    try {
      const user = await loginFn();
      set({ user, isLoading: false });
      return { success: true };
    } catch (e) {
      let message: string;

      if (e instanceof ValidationError) {
        message = e.message;
      } else {
        message = translateAuthError(
          e instanceof Error ? e.message : "Error desconocido",
        );
      }

      set({ error: message, isLoading: false });
      return { success: false };
    }
  },
  logout: async (logoutFn) => {
    set({ isLoading: true });
    try {
      await logoutFn();
      set({ user: null, error: null, isLoading: false });
    } catch {
      set({
        isLoading: false,
        error: "No se pudo cerrar sesión. Inténtalo de nuevo.",
      });
    }
  },
  register: async (registerFn) => {
    set({ isLoading: true, error: null });
    try {
      const user = await registerFn();
      set({ user, isLoading: false });
      return { success: true };
    } catch (e) {
      const message = e instanceof Error ? e.message : "Error desconocido";
      set({
        error: translateAuthError(message),
        isLoading: false,
      });
      return { success: false };
    }
  },
}));
