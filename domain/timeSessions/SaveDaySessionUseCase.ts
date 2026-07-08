import { SegmentSchema } from "./SegmentSchema";
import { DraftSegment } from "./TimeSession";
import { SaveDayParams, TimeSessionPort } from "./TimeSessionPort";
import { calcMinutes } from "./TimeSessionUtils";
import { ValidationError } from "./ValidationError";

export type SaveDaySessionInput = {
  userId: string;
  date: string;
  segments: DraftSegment[];
  existingSession: SaveDayParams["existingSession"];
  companyId?: string | null;
};

// Port 1:1 de handleSave() en fichajes-workspace.tsx (web), sin las partes
// de UI (toasts, setSubmitting) — eso vive en la pantalla / el store.
export class SaveDaySessionUseCase {
  constructor(private readonly port: TimeSessionPort) {}

  async execute(input: SaveDaySessionInput): Promise<void> {
    const hasPartialSegment = input.segments.some(
      (segment) => Boolean(segment.start) !== Boolean(segment.end),
    );

    if (hasPartialSegment) {
      throw new ValidationError(
        "No dejes tramos con una sola hora registrada.",
      );
    }

    const validSegments = input.segments.filter(
      (segment) => segment.start && segment.end,
    );

    if (validSegments.length === 0) {
      throw new ValidationError(
        "Necesitas al menos una entrada y una salida para guardar.",
      );
    }

    for (const segment of validSegments) {
      const result = SegmentSchema.safeParse(segment);
      if (!result.success) {
        throw new ValidationError(result.error.issues[0].message);
      }
    }

    await this.port.saveDay({
      userId: input.userId,
      date: input.date,
      companyId: input.companyId ?? null,
      existingSession: input.existingSession,
      segments: validSegments.map((segment) => ({
        start: segment.start,
        end: segment.end,
      })),
    });
  }

  /** Utilidad para que la UI muestre el total en vivo mientras se edita. */
  static computeTotalMinutes(segments: DraftSegment[]): number {
    return segments
      .filter((segment) => segment.start && segment.end)
      .reduce(
        (sum, segment) => sum + calcMinutes(segment.start, segment.end),
        0,
      );
  }
}
