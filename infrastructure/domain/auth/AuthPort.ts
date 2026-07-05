import { User } from "./User.ts";

export interface AuthPort {
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  register(email: string, password: string): Promise<User>;
}
