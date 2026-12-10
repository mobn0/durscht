import { Component, effect, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { DrinkService } from './services/drink.service';
import { ReminderService } from './services/reminder.service';
import { SettingsService } from './services/settings.service';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private drinkService = inject(DrinkService);
  private toast = inject(ToastController);
  private settings = inject(SettingsService);
  private reminders = inject(ReminderService);
  // injected here so the theme gets applied on start
  private theme = inject(ThemeService);

  private ready = false;
  private lastTotal = 0;

  constructor() {
    this.drinkService
      .load()
      .catch((err) => console.error('load failed', err))
      .finally(() => (this.ready = true));

    // reminders are scheduled again on every start (they can get lost after a reboot)
    this.reminders.schedule(this.settings.settings()).catch((err) => console.warn(err));

    // notification when the daily goal gets reached
    effect(() => {
      const total = this.drinkService.todayTotal();
      const goal = this.settings.settings().goalMl;
      if (this.ready && this.lastTotal < goal && total >= goal) {
        this.reminders.notifyGoalReached(goal).catch((err) => console.warn(err));
      }
      this.lastTotal = total;
    });

    this.drinkService.syncError$.subscribe(async (message) => {
      const t = await this.toast.create({ message, color: 'danger', duration: 3000, position: 'top' });
      await t.present();
    });
  }
}
