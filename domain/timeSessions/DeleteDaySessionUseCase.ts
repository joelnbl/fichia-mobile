import { TimeSession } from "./TimeSession";
import { TimeSessionPort } from "./TimeSessionPort";

// Port 1:1 de handleDelete() en fichajes-workspace.tsx (web), sin el
// window.confirm ni los toasts, que son responsabilidad de la pantalla.
export class DeleteDaySessionUseCase {
  constructor(private readonly port: TimeSessionPort) {}

  async execute(session: TimeSession): Promise<void> {
    await this.port.deleteDay(session);
  }
}
