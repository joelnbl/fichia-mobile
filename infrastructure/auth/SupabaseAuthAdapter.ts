import { createClient, SupabaseClient } from "@supabase/supabase-js";

import { AuthPort } from "../../domain/auth/AuthPort";
import { User } from "../../domain/auth/User";
import { PlatformStorage } from "../storage/PlatformStorageAdapter";

export class SupabaseAuthAdapter implements AuthPort {
  private readonly client: SupabaseClient;

  constructor() {
    this.client = createClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          storage: PlatformStorage,
          autoRefreshToken: true,
          persistSession: true,
        },
      },
    );
  }

  async getSession(): Promise<User | null> {
    const { data } = await this.client.auth.getSession();
    if (!data.session?.user) return null;
    return new User(
      data.session.user.id,
      data.session.user.email!,
      data.session?.user.user_metadata.email_verified ?? false,
    );
  }

  async login(email: string, password: string): Promise<User> {
    const { data, error } = await this.client.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw new Error(error.message);
    return new User(
      data.user!.id,
      data.user!.email!,
      data.session?.user.user_metadata.email_verified ?? false,
    );
  }

  async logout(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async register(email: string, password: string): Promise<User> {
    const { data, error } = await this.client.auth.signUp({ email, password });

    if (error) throw new Error(error.message);
    return new User(
      data.user!.id,
      data.user!.email!,
      data.session?.user.user_metadata.email_verified ?? false,
    );
  }
}
