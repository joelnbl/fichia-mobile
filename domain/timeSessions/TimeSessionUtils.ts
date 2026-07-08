import { TimeSession } from "./TimeSession";

// Port 1:1 de calcMinutes() en fichajes-workspace.tsx (web)
export function calcMinutes(start: string, end: string): number {
  const [startHour, startMinute] = start.split(":").map(Number);
  const [endHour, endMinute] = end.split(":").map(Number);
  let minutes = endHour * 60 + endMinute - (startHour * 60 + startMinute);
  if (minutes < 0) minutes += 1440; // cruza medianoche
  return minutes;
}

// Port 1:1 de getCurrentTimeString() en fichajes-workspace.tsx (web)
export function getCurrentTimeString(): string {
  const now = new Date();
  return `${`${now.getHours()}`.padStart(2, "0")}:${`${now.getMinutes()}`.padStart(2, "0")}`;
}

// Port 1:1 de getSessionDurationMinutes() en fichajes-workspace.tsx (web)
export function getSessionDurationMinutes(session: TimeSession): number {
  return session.duration || session.hours * 60 + session.minutes;
}

// Port 1:1 de formatLocalDateISO() en lib/date.ts (web)
export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMinutesLabel(value: number): string {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  return `${hours}h ${minutes.toString().padStart(2, "0")}m`;
}

export type DateRange = { start: string; end: string };

/** Lunes a domingo de la semana que contiene `date`. */
export function getWeekRange(date: Date): DateRange {
  const day = date.getDay(); // 0 = domingo
  const diffToMonday = day === 0 ? -6 : 1 - day;

  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return {
    start: formatLocalDateISO(monday),
    end: formatLocalDateISO(sunday),
  };
}

/** Primer y último día del mes que contiene `date`. */
export function getMonthRange(date: Date): DateRange {
  const first = new Date(date.getFullYear(), date.getMonth(), 1);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);

  return {
    start: formatLocalDateISO(first),
    end: formatLocalDateISO(last),
  };
}

export function formatShortDayLabel(dateIso: string): string {
  const [year, month, day] = dateIso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  const weekday = date.toLocaleDateString("es-ES", { weekday: "short" });
  const label = `${weekday}, ${date.getDate()} ${date.toLocaleDateString("es-ES", { month: "short" })}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

// Port 1:1 de isMissingCompanyIdColumnError() en lib/time-sessions.ts (web).
// Deja que la app funcione aunque la instancia de Supabase todavía no
// tenga la columna company_id.
export function isMissingCompanyIdColumnError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const candidate = error as { code?: string; message?: string };
  if (typeof candidate.message !== "string") return false;

  return (
    (candidate.code === "42703" &&
      candidate.message.includes("time_sessions.company_id")) ||
    (candidate.code === "PGRST204" &&
      candidate.message.includes("'company_id' column of 'time_sessions'"))
  );
}

// Port 1:1 de omitCompanyId() en lib/time-sessions.ts (web)
export function omitCompanyId<T extends Record<string, unknown>>(
  payload: T,
): Omit<T, "company_id"> {
  const { company_id, ...rest } = payload;
  return rest;
}
