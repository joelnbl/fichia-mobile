import { DraftSegment, TimeSession, createDraftSegment } from "./TimeSession";
import { TimeSessionPort } from "./TimeSessionPort";

export type GetDaySessionResult = {
  session: TimeSession | null;
  segments: DraftSegment[];
};

// Port 1:1 de la lógica `syncPanelState` en fichajes-workspace.tsx (web):
// - Sin sesión ese día -> un tramo vacío.
// - Sesión existente, no partida -> un tramo con su start/end.
// - Sesión partida -> se cargan los tramos hijos (parent_shift_id).
export class GetDaySessionUseCase {
  constructor(private readonly port: TimeSessionPort) {}

  async execute(userId: string, date: string): Promise<GetDaySessionResult> {
    const session = await this.port.fetchRootSessionByDate(userId, date);

    if (!session) {
      return { session: null, segments: [createDraftSegment()] };
    }

    if (!session.is_split_shift) {
      return {
        session,
        segments: [
          createDraftSegment(session.start_time || "", session.end_time || ""),
        ],
      };
    }

    const children = await this.port.fetchSegments(session.id);

    if (children.length > 0) {
      return {
        session,
        segments: children.map((child) =>
          createDraftSegment(child.start_time || "", child.end_time || ""),
        ),
      };
    }

    return {
      session,
      segments: [
        createDraftSegment(session.start_time || "", ""),
        createDraftSegment("", session.end_time || ""),
      ],
    };
  }
}
