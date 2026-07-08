import { createClient, SupabaseClient } from "@supabase/supabase-js";

import {
  SaveDayParams,
  TimeSessionPort,
} from "@/domain/timeSessions/TimeSessionPort";
import {
  calcMinutes,
  isMissingCompanyIdColumnError,
  omitCompanyId,
} from "@/domain/timeSessions/TimeSessionUtils";
import { PlatformStorage } from "@/infrastructure/storage/PlatformStorageAdapter";
import { TimeSession } from "../../domain/timeSessions/TimeSession";

export class SupabaseTimeSessionAdapter implements TimeSessionPort {
  private readonly client: SupabaseClient;

  constructor() {
    // Misma configuración que SupabaseAuthAdapter. Si en el futuro se
    // extrae un cliente compartido entre adaptadores, sustituir aquí.
    this.client = createClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          storage: PlatformStorage,
          autoRefreshToken: true,
          persistSession: true,
        },
      },
    );
  }

  async fetchRootSessionByDate(
    userId: string,
    date: string,
  ): Promise<TimeSession | null> {
    const { data, error } = await this.client
      .from("time_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .is("parent_shift_id", null)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const rows = (data as TimeSession[] | null) || [];
    return rows[0] ?? null;
  }

  async fetchSessionsInRange(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<TimeSession[]> {
    const { data, error } = await this.client
      .from("time_sessions")
      .select("*")
      .eq("user_id", userId)
      .is("parent_shift_id", null)
      .gte("date", startDate)
      .lte("date", endDate)
      .order("date", { ascending: false });

    if (error) throw error;

    return (data as TimeSession[] | null) || [];
  }

  async fetchSegments(parentShiftId: string): Promise<TimeSession[]> {
    const { data, error } = await this.client
      .from("time_sessions")
      .select("*")
      .eq("parent_shift_id", parentShiftId)
      .order("start_time");

    if (error) throw error;

    return (data as TimeSession[] | null) || [];
  }

  async saveDay(params: SaveDayParams): Promise<void> {
    const { userId, date, segments, existingSession, companyId } = params;

    const totalMinutesSelected = segments.reduce(
      (sum, segment) => sum + calcMinutes(segment.start, segment.end),
      0,
    );
    const totalHours = Number((totalMinutesSelected / 60).toFixed(2));
    const isSplit = segments.length > 1;

    if (existingSession) {
      const updatePayload = {
        hours: Math.floor(totalMinutesSelected / 60),
        minutes: totalMinutesSelected % 60,
        duration: totalMinutesSelected,
        total_hours: totalHours,
        description: existingSession.description || null,
        date,
        start_time: segments[0].start,
        end_time: segments[segments.length - 1].end,
        is_split_shift: isSplit,
        company_id: existingSession.company_id || null,
      };

      let updateResult = await this.client
        .from("time_sessions")
        .update(updatePayload)
        .eq("id", existingSession.id);

      if (isMissingCompanyIdColumnError(updateResult.error)) {
        updateResult = await this.client
          .from("time_sessions")
          .update(omitCompanyId(updatePayload))
          .eq("id", existingSession.id);
      }

      if (updateResult.error) throw updateResult.error;

      // Se borran y recrean los tramos hijos, igual que en el web: más
      // simple y fiable que hacer un diff campo a campo.
      await this.client
        .from("time_sessions")
        .delete()
        .eq("parent_shift_id", existingSession.id);

      if (isSplit) {
        await this.insertChildSegments(
          segments,
          existingSession.user_id,
          existingSession.company_id || null,
          date,
          existingSession.id,
        );
      }

      return;
    }

    // Evitar duplicados: ya existe una jornada root ese día para este usuario.
    const { data: existing, error: existingError } = await this.client
      .from("time_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("date", date)
      .is("parent_shift_id", null);

    if (existingError) throw existingError;

    if ((existing as TimeSession[] | null)?.length) {
      throw new Error("DUPLICATE_SESSION");
    }

    const parentPayload = {
      user_id: userId,
      company_id: companyId ?? null,
      date,
      hours: Math.floor(totalMinutesSelected / 60),
      minutes: totalMinutesSelected % 60,
      duration: totalMinutesSelected,
      total_hours: totalHours,
      is_split_shift: isSplit,
      start_time: segments[0].start,
      end_time: segments[segments.length - 1].end,
    };

    let parentResult = await this.client
      .from("time_sessions")
      .insert(parentPayload)
      .select()
      .single();

    if (isMissingCompanyIdColumnError(parentResult.error)) {
      parentResult = await this.client
        .from("time_sessions")
        .insert(omitCompanyId(parentPayload))
        .select()
        .single();
    }

    if (parentResult.error) throw parentResult.error;

    if (isSplit && parentResult.data) {
      await this.insertChildSegments(
        segments,
        userId,
        companyId ?? null,
        date,
        parentResult.data.id,
      );
    }
  }

  async deleteDay(session: TimeSession): Promise<void> {
    await this.client
      .from("time_sessions")
      .delete()
      .eq("parent_shift_id", session.id);

    const { error } = await this.client
      .from("time_sessions")
      .delete()
      .eq("id", session.id);

    if (error) throw error;
  }

  private async insertChildSegments(
    segments: SaveDayParams["segments"],
    userId: string,
    companyId: string | null,
    date: string,
    parentShiftId: string,
  ) {
    const childPayload = segments.map((segment) => {
      const minutes = calcMinutes(segment.start, segment.end);
      return {
        user_id: userId,
        company_id: companyId,
        date,
        start_time: segment.start,
        end_time: segment.end,
        hours: Math.floor(minutes / 60),
        minutes: minutes % 60,
        duration: minutes,
        total_hours: Number((minutes / 60).toFixed(2)),
        parent_shift_id: parentShiftId,
      };
    });

    let childResult = await this.client
      .from("time_sessions")
      .insert(childPayload);

    if (isMissingCompanyIdColumnError(childResult.error)) {
      childResult = await this.client
        .from("time_sessions")
        .insert(childPayload.map((payload) => omitCompanyId(payload)));
    }

    if (childResult.error) throw childResult.error;
  }
}
