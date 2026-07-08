import { TimeSession } from "./TimeSession";

export type SaveDaySegmentInput = {
  start: string; // HH:mm
  end: string; // HH:mm
};

export type SaveDayParams = {
  userId: string;
  date: string; // YYYY-MM-DD
  segments: SaveDaySegmentInput[];
  existingSession: TimeSession | null;
  companyId?: string | null;
};

// Mismo principio de inversión de dependencias que AuthPort:
// el dominio define el contrato, la infraestructura lo implementa.
export interface TimeSessionPort {
  /** Sesión "padre" (root, sin parent_shift_id) de un usuario en una fecha concreta. */
  fetchRootSessionByDate(
    userId: string,
    date: string,
  ): Promise<TimeSession | null>;

  /** Tramos hijos (turno partido) de una sesión padre. */
  fetchSegments(parentShiftId: string): Promise<TimeSession[]>;

  /**
   * Jornadas "padre" (root) de un usuario dentro de un rango de fechas
   * [startDate, endDate], ambos inclusive, ordenadas de más reciente a
   * más antigua. Usado para el historial/resumen.
   */
  fetchSessionsInRange(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<TimeSession[]>;

  /** Crea o actualiza la jornada de un día completo (con sus tramos). */
  saveDay(params: SaveDayParams): Promise<void>;

  /** Elimina la jornada (padre + tramos hijos). */
  deleteDay(session: TimeSession): Promise<void>;
}
