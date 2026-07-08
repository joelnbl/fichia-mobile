import { TimeSession } from "./TimeSession";
import { TimeSessionPort } from "./TimeSessionPort";

export class DeleteDaySessionUseCase {
  constructor(private readonly port: TimeSessionPort) {}

  async execute(session: TimeSession): Promise<void> {
    await this.port.deleteDay(session);
  }
}
