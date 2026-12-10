import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';

// small json wrapper around capacitor preferences (local storage on the device)
@Injectable({
  providedIn: 'root',
})
export class StorageService {
  async get<T>(key: string, fallback: T): Promise<T> {
    const { value } = await Preferences.get({ key });
    if (value === null) return fallback;
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }

  async set(key: string, value: unknown): Promise<void> {
    await Preferences.set({ key, value: JSON.stringify(value) });
  }

  async remove(...keys: string[]): Promise<void> {
    await Promise.all(keys.map((key) => Preferences.remove({ key })));
  }
}
