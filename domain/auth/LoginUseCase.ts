import { AuthPort } from "./AuthPort";
import { User } from "./User";

export class LoginUseCase {
  constructor(private readonly authPort: AuthPort) {}

  async execute(email: string, password: string): Promise<User> {
    if (!email) throw new Error("El email es obligatorio");
    if (!password) throw new Error("La contraseña es obligatoria");
    return this.authPort.login(email, password);
  }
}
