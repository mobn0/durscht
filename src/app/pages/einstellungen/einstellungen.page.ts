import { Component, computed, inject } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { AuthService } from '../../services/auth.service';
import { DrinkService } from '../../services/drink.service';
import { NetworkService } from '../../services/network.service';
import { ReminderService } from '../../services/reminder.service';
import { Settings, SettingsService } from '../../services/settings.service';
import { errorMessage } from '../../utils/errors';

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
  private alerts = inject(AlertController);
  network = inject(NetworkService);
  drinkService = inject(DrinkService);
  auth = inject(AuthService);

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

  async editUsername(): Promise<void> {
    if (!this.network.connected()) {
      await this.showToast('Dafür brauchst du Internet.');
      return;
    }
    const alert = await this.alerts.create({
      header: 'Benutzername',
      message: 'So heisst du in der Rangliste.',
      inputs: [{ name: 'username', type: 'text', value: this.auth.username() ?? '', attributes: { maxlength: 24 } }],
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Speichern', role: 'confirm' },
      ],
    });
    await alert.present();

    const { data, role } = await alert.onDidDismiss();
    if (role !== 'confirm') return;
    const name = String(data?.values?.username ?? '').trim();
    if (name === this.auth.username()) return;
    if (name.length < 2 || name.length > 24) {
      await this.showToast('Der Benutzername muss 2 bis 24 Zeichen lang sein.');
      return;
    }
    try {
      await this.auth.updateUsername(name);
      await this.showToast('Benutzername gespeichert.');
    } catch (err) {
      await this.showToast(errorMessage(err));
    }
  }

  async logout(): Promise<void> {
    // try to send open changes first, they would be lost otherwise
    await this.drinkService.sync().catch(() => undefined);
    const pending = this.drinkService.pendingCount();

    const alert = await this.alerts.create({
      header: 'Abmelden?',
      message:
        pending > 0
          ? `${pending} Änderung(en) sind noch nicht synchronisiert und gehen verloren.`
          : 'Deine Getränke bleiben in deinem Konto gespeichert.',
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Abmelden', role: 'destructive' },
      ],
    });
    await alert.present();

    const { role } = await alert.onDidDismiss();
    if (role === 'destructive') await this.auth.signOut();
  }

  private async showToast(message: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, position: 'top' });
    await t.present();
  }
}
