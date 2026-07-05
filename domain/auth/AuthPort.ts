import { User } from "./User";

export interface AuthPort {
  login(email: string, password: string): Promise<User>;
  logout(): Promise<void>;
  register(email: string, password: string): Promise<User>;
  getSession(): Promise<User | null>;
}
