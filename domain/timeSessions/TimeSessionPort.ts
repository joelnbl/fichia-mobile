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

export interface TimeSessionPort {
  fetchRootSessionByDate(
    userId: string,
    date: string,
  ): Promise<TimeSession | null>;

  fetchSegments(parentShiftId: string): Promise<TimeSession[]>;

  fetchSessionsInRange(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<TimeSession[]>;

  saveDay(params: SaveDayParams): Promise<void>;

  deleteDay(session: TimeSession): Promise<void>;
}
