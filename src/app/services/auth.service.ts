import { computed, inject, Injectable, signal } from '@angular/core';
import { isAuthRetryableFetchError, User } from '@supabase/supabase-js';
import { UserError } from '../utils/errors';
import { NetworkService } from './network.service';
import { StorageService } from './storage.service';
import { AUTH_STORAGE_KEY, SupabaseService } from './supabase.service';

const USERNAME_KEY = 'username';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private supabase = inject(SupabaseService);
  private storage = inject(StorageService);
  private network = inject(NetworkService);

  readonly user = signal<User | null>(null);
  readonly userId = computed(() => this.user()?.id ?? null);
  readonly username = signal<string | null>(null);

  constructor() {
    this.network.reconnected$.subscribe(() => {
      if (this.userId()) this.loadProfile().catch((err) => console.warn('profile', err));
    });
  }

  async init(): Promise<void> {
    const auth = this.supabase.client.auth;
    const { data, error } = await auth.getSession();
    let user = data.session?.user ?? null;

    // offline with an expired token supabase can't refresh it, but the session is still saved.
    // so you stay logged in and the token gets refreshed as soon as there is internet again
    if (!user && error && isAuthRetryableFetchError(error)) {
      const saved = await this.storage.get<{ user?: User } | null>(AUTH_STORAGE_KEY, null);
      user = saved?.user ?? null;
    }

    this.user.set(user);
    this.username.set(user ? await this.storage.get<string | null>(USERNAME_KEY, null) : null);

    auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        this.user.set(null);
      } else if (session && session.user.id !== this.userId()) {
        this.user.set(session.user);
      }
    });
  }

  async signIn(email: string, password: string): Promise<void> {
    const { data, error } = await this.supabase.client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    this.user.set(data.user);
  }

  // returns false if the email has to be confirmed before you can log in
  async signUp(email: string, password: string, username: string): Promise<boolean> {
    const name = username.trim();
    const { data: free, error: checkError } = await this.supabase.client.rpc('username_available', { name });
    if (checkError) throw checkError;
    if (!free) throw new UserError('Dieser Benutzername ist schon vergeben.');

    const { data, error } = await this.supabase.client.auth.signUp({
      email: email.trim(),
      password,
      // the database trigger creates the profile with this username
      options: { data: { username: name } },
    });
    if (error) throw error;
    if (!data.session || !data.user) return false;
    this.user.set(data.user);
    return true;
  }

  async signOut(): Promise<void> {
    // local = only this device, works offline too
    await this.supabase.client.auth.signOut({ scope: 'local' });
    this.user.set(null);
    await this.saveUsername(null);
  }

  async loadProfile(): Promise<void> {
    const id = this.userId();
    if (!id) return;
    const { data, error } = await this.supabase.client.from('profiles').select('username').eq('id', id).maybeSingle();
    if (error) throw error;
    if (data) await this.saveUsername(data.username);
  }

  async updateUsername(username: string): Promise<void> {
    const name = username.trim();
    const { error } = await this.supabase.client.from('profiles').update({ username: name }).eq('id', this.userId());
    if (error) throw error;
    await this.saveUsername(name);
  }

  // saved locally so the name is also shown offline
  private async saveUsername(name: string | null): Promise<void> {
    this.username.set(name);
    await this.storage.set(USERNAME_KEY, name);
  }
}
