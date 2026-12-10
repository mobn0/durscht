import { Component, computed, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { DeviceService } from '../../services/device.service';
import { DrinkService } from '../../services/drink.service';
import { NetworkService } from '../../services/network.service';
import { ReminderService } from '../../services/reminder.service';
import { Settings, SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-einstellungen',
  templateUrl: 'einstellungen.page.html',
  styleUrls: ['einstellungen.page.scss'],
  standalone: false,
})
export class EinstellungenPage {
  private settingsService = inject(SettingsService);
  private reminders = inject(ReminderService);
  private toast = inject(ToastController);
  network = inject(NetworkService);
  drinkService = inject(DrinkService);
  device = inject(DeviceService);

  settings = this.settingsService.settings;
  hours = Array.from({ length: 24 }, (_, i) => i);
  intervals = [1, 2, 3, 4];
  reminderTimes = computed(() => this.reminders.reminderHours(this.settings()));

  themeMode = computed(() => {
    const dark = this.settings().darkMode;
    return dark === null ? 'system' : dark ? 'dark' : 'light';
  });

  async setTheme(mode: string): Promise<void> {
    await this.settingsService.update({ darkMode: mode === 'system' ? null : mode === 'dark' });
  }

  async setGoal(value: number): Promise<void> {
    await this.settingsService.update({ goalMl: value });
  }

  async setReminders(enabled: boolean): Promise<void> {
    if (enabled && !(await this.reminders.requestPermission())) {
      await this.showToast('Benachrichtigungen sind nicht erlaubt.');
      await this.settingsService.update({ remindersEnabled: false });
      return;
    }
    await this.updateReminders({ remindersEnabled: enabled });
  }

  async updateReminders(patch: Partial<Settings>): Promise<void> {
    const next = { ...this.settings(), ...patch };
    if (next.reminderStart > next.reminderEnd) {
      await this.showToast('Start muss vor dem Ende sein.');
      return;
    }
    await this.settingsService.update(patch);
    await this.reminders.schedule(this.settings());
  }

  async testNotification(): Promise<void> {
    await this.reminders.notifyGoalReached(this.settings().goalMl);
  }

  private async showToast(message: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, position: 'top' });
    await t.present();
  }
}
