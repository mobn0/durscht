import { inject, Injectable, signal } from '@angular/core';
import { StorageService } from './storage.service';

export interface Settings {
  goalMl: number;
  remindersEnabled: boolean;
  reminderInterval: number; // hours
  reminderStart: number; // hour of day
  reminderEnd: number;
  darkMode: boolean | null; // null = like the system
}

const DEFAULTS: Settings = {
  goalMl: 2000,
  remindersEnabled: false,
  reminderInterval: 2,
  reminderStart: 8,
  reminderEnd: 20,
  darkMode: null,
};

const KEY = 'settings';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  private storage = inject(StorageService);

  readonly settings = signal<Settings>(DEFAULTS);

  async init(): Promise<void> {
    const saved = await this.storage.get<Partial<Settings>>(KEY, {});
    this.settings.set({ ...DEFAULTS, ...saved });
  }

  async update(patch: Partial<Settings>): Promise<void> {
    this.settings.update((s) => ({ ...s, ...patch }));
    await this.storage.set(KEY, this.settings());
  }
}
