import { create } from "zustand";

import { ListSessionsResult } from "@/domain/timeSessions/ListSessionsUseCase";
import { TimeSession } from "../../domain/timeSessions/TimeSession";

interface SessionsListState {
  sessions: TimeSession[];
  totalMinutes: number;
  isLoading: boolean;
  isDeleting: boolean;
  error: string | null;

  load: (loadFn: () => Promise<ListSessionsResult>) => Promise<void>;
  remove: (
    sessionId: string,
    removeFn: () => Promise<void>,
  ) => Promise<{ success: boolean }>;
}

export const useSessionsListStore = create<SessionsListState>((set, get) => ({
  sessions: [],
  totalMinutes: 0,
  isLoading: false,
  isDeleting: false,
  error: null,

  load: async (loadFn) => {
    set({ isLoading: true, error: null });
    try {
      const result = await loadFn();
      set({
        sessions: result.sessions,
        totalMinutes: result.totalMinutes,
        isLoading: false,
      });
    } catch {
      set({
        error: "No se pudo cargar el historial.",
        isLoading: false,
      });
    }
  },

  remove: async (sessionId, removeFn) => {
    set({ isDeleting: true, error: null });
    try {
      await removeFn();
      // Optimista: la quitamos ya de la lista en vez de esperar un reload.
      set({
        sessions: get().sessions.filter((s) => s.id !== sessionId),
        isDeleting: false,
      });
      return { success: true };
    } catch {
      set({
        error: "No se pudo eliminar esa jornada.",
        isDeleting: false,
      });
      return { success: false };
    }
  },
}));
