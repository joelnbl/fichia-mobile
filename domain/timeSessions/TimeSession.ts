// Espejo exacto de `lib/supabase.ts` -> TimeSession en el proyecto web.
// Mantener sincronizado si cambia el esquema de la tabla `time_sessions`.
export type TimeSession = {
  id: string;
  user_id: string;
  company_id?: string | null;
  hours: number;
  minutes: number;
  date: string; // YYYY-MM-DD
  duration: number | null; // en minutos
  description: string | null;
  is_overtime?: boolean;
  overtime_minutes?: number;
  start_time?: string | null; // HH:mm
  end_time?: string | null; // HH:mm
  is_split_shift?: boolean;
  parent_shift_id?: string | null;
  total_hours?: number;
  created_at: string;
};

// Un "tramo" en edición dentro de la app (no persistido hasta guardar).
// Equivale a `DraftSegment` en fichajes-workspace.tsx (web).
export type DraftSegment = {
  id: string;
  start: string; // HH:mm
  end: string; // HH:mm
};

export function createDraftSegment(start = "", end = ""): DraftSegment {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    start,
    end,
  };
}
