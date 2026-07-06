import { AuthPort } from "./AuthPort";
import { LoginSchema } from "./LoginSchema";
import { User } from "./User";
import { ValidationError } from "./ValidationError";

export class LoginUseCase {
  constructor(private readonly authPort: AuthPort) {}

  async execute(email: string, password: string): Promise<User> {
    const result = LoginSchema.safeParse({ email, password });
    if (!result.success) {
      throw new ValidationError(result.error.issues[0].message);
    }
    return this.authPort.login(email, password);
  }
}
