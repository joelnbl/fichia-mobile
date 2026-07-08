import { TimeSession } from "./TimeSession";
import { TimeSessionPort } from "./TimeSessionPort";
import { getSessionDurationMinutes } from "./TimeSessionUtils";

export type ListSessionsResult = {
  sessions: TimeSession[];
  totalMinutes: number;
};

// Lista las jornadas de un usuario en un rango [startDate, endDate] y
// calcula el total trabajado — usado por la pantalla de historial/resumen.
export class ListSessionsUseCase {
  constructor(private readonly port: TimeSessionPort) {}

  async execute(
    userId: string,
    startDate: string,
    endDate: string,
  ): Promise<ListSessionsResult> {
    const sessions = await this.port.fetchSessionsInRange(
      userId,
      startDate,
      endDate,
    );

    const totalMinutes = sessions.reduce(
      (sum, session) => sum + getSessionDurationMinutes(session),
      0,
    );

    return { sessions, totalMinutes };
  }
}
