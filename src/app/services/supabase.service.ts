import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { createClient, SupabaseClient, SupportedStorage } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export const AUTH_STORAGE_KEY = 'durscht-auth';

// the login session is saved with capacitor preferences, so you stay logged in after closing the app
const preferencesStorage: SupportedStorage = {
  getItem: async (key) => (await Preferences.get({ key })).value,
  setItem: async (key, value) => {
    await Preferences.set({ key, value });
  },
  removeItem: async (key) => {
    await Preferences.remove({ key });
  },
};

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  readonly client: SupabaseClient = createClient(environment.supabaseUrl, environment.supabaseKey, {
    auth: {
      storage: preferencesStorage,
      storageKey: AUTH_STORAGE_KEY,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
}
