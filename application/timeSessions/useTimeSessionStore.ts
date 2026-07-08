import { create } from "zustand";

import { GetDaySessionResult } from "@/domain/timeSessions/GetDaySessionUseCase";
import { ValidationError } from "@/domain/timeSessions/ValidationError";
import {
  DraftSegment,
  TimeSession,
  createDraftSegment,
} from "../../domain/timeSessions/TimeSession";

interface TimeSessionState {
  session: TimeSession | null;
  segments: DraftSegment[];
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  load: (loadFn: () => Promise<GetDaySessionResult>) => Promise<void>;
  save: (saveFn: () => Promise<void>) => Promise<{ success: boolean }>;
  remove: (removeFn: () => Promise<void>) => Promise<{ success: boolean }>;

  updateSegment: (
    segmentId: string,
    field: "start" | "end",
    value: string,
  ) => void;
  addSegment: () => void;
  removeSegment: (segmentId: string) => void;
  reset: () => void;
}

type LoadFn = () => Promise<GetDaySessionResult>;
type SaveFn = () => Promise<void>;
type RemoveFn = () => Promise<void>;

export const useTimeSessionStore = create<TimeSessionState>((set, get) => ({
  session: null,
  segments: [createDraftSegment()],
  isLoading: false,
  isSaving: false,
  error: null,

  load: async (loadFn: LoadFn) => {
    set({ isLoading: true, error: null });
    try {
      const result = await loadFn();
      set({
        session: result.session,
        segments: result.segments,
        isLoading: false,
      });
    } catch {
      set({
        error: "No se pudo cargar el fichaje de este día.",
        isLoading: false,
      });
    }
  },

  save: async (saveFn: SaveFn) => {
    set({ isSaving: true, error: null });
    try {
      await saveFn();
      set({ isSaving: false });
      return { success: true };
    } catch (e) {
      let message: string;

      if (e instanceof ValidationError) {
        message = e.message;
      } else if (e instanceof Error && e.message === "DUPLICATE_SESSION") {
        message = "Ya existe un fichaje. Selecciónalo para editarlo.";
      } else {
        message = "No se pudo guardar. Inténtalo otra vez.";
      }

      set({ error: message, isSaving: false });
      return { success: false };
    }
  },

  remove: async (removeFn: RemoveFn) => {
    set({ isSaving: true, error: null });
    try {
      await removeFn();
      set({ isSaving: false });
      return { success: true };
    } catch {
      set({
        error: "No se pudo eliminar. Inténtalo otra vez.",
        isSaving: false,
      });
      return { success: false };
    }
  },

  updateSegment: (segmentId: string, field: "start" | "end", value: string) => {
    set({
      segments: get().segments.map((segment: DraftSegment) =>
        segment.id === segmentId ? { ...segment, [field]: value } : segment,
      ),
    });
  },

  addSegment: () => {
    set({ segments: [...get().segments, createDraftSegment()] });
  },

  removeSegment: (segmentId: string) => {
    const current = get().segments;
    if (current.length <= 1) return;
    set({
      segments: current.filter(
        (segment: DraftSegment) => segment.id !== segmentId,
      ),
    });
  },

  reset: () => {
    set({ session: null, segments: [createDraftSegment()], error: null });
  },
}));
