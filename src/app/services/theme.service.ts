import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SettingsService } from './settings.service';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private settings = inject(SettingsService);
  private media = window.matchMedia('(prefers-color-scheme: dark)');

  private systemDark = signal(this.media.matches);
  readonly dark = computed(() => this.settings.settings().darkMode ?? this.systemDark());

  constructor() {
    this.media.addEventListener('change', (e) => this.systemDark.set(e.matches));
    effect(() => this.apply(this.dark()));
  }

  private apply(dark: boolean): void {
    // ionic dark palette is enabled with this class (dark.class.css)
    document.documentElement.classList.toggle('ion-palette-dark', dark);
    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: dark ? Style.Dark : Style.Light }).catch(() => undefined);
    }
  }
}
