import { AuthPort } from "./AuthPort";
import { RegisterSchema } from "./RegisterSchema.ts";
import { User } from "./User";

export class RegisterUseCase {
  constructor(private readonly authPort: AuthPort) {}

  async execute(email: string, password: string): Promise<User> {
    const result = RegisterSchema.safeParse({ email, password });
    if (!result.success) {
      throw new Error(result.error.issues[0].message);
    }
    return this.authPort.register(email, password);
  }
}
