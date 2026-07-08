import { DraftSegment, TimeSession, createDraftSegment } from "./TimeSession";
import { TimeSessionPort } from "./TimeSessionPort";

export type GetDaySessionResult = {
  session: TimeSession | null;
  segments: DraftSegment[];
};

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
