import { createClient, SupabaseClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AuthPort } from "../../domain/auth/AuthPort.ts";
import { User } from "../../domain/auth/User.ts";

const CHUNK_SIZE = 1800;

const ChunkedSecureStore = {
  async getItem(key: string): Promise<string | null> {
    const count = await SecureStore.getItemAsync(`${key}_count`);
    if (!count) return SecureStore.getItemAsync(key);
    const chunks = await Promise.all(
      Array.from({ length: parseInt(count) }, (_, i) =>
        SecureStore.getItemAsync(`${key}_${i}`),
      ),
    );
    return chunks.every(Boolean) ? chunks.join("") : null;
  },
  async setItem(key: string, value: string): Promise<void> {
    if (value.length <= CHUNK_SIZE) {
      await SecureStore.setItemAsync(key, value);
      return;
    }
    const chunks = value.match(new RegExp(`.{1,${CHUNK_SIZE}}`, "g")) ?? [];
    await Promise.all([
      SecureStore.setItemAsync(`${key}_count`, String(chunks.length)),
      ...chunks.map((chunk, i) =>
        SecureStore.setItemAsync(`${key}_${i}`, chunk),
      ),
    ]);
  },
  async removeItem(key: string): Promise<void> {
    const count = await SecureStore.getItemAsync(`${key}_count`);
    if (count) {
      await Promise.all([
        SecureStore.deleteItemAsync(`${key}_count`),
        ...Array.from({ length: parseInt(count) }, (_, i) =>
          SecureStore.deleteItemAsync(`${key}_${i}`),
        ),
      ]);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  },
};

export class SupabaseAuthAdapter implements AuthPort {
  private readonly client: SupabaseClient;

  constructor() {
    this.client = createClient(
      process.env.EXPO_PUBLIC_SUPABASE_URL!,
      process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          storage: ChunkedSecureStore,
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
