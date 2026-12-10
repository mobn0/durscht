import { Component, effect, inject, untracked } from '@angular/core';
import { NavController, ToastController } from '@ionic/angular/lazy';
import { AuthService } from './services/auth.service';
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
  private auth = inject(AuthService);
  private drinkService = inject(DrinkService);
  private nav = inject(NavController);
  private toast = inject(ToastController);
  private settings = inject(SettingsService);
  private reminders = inject(ReminderService);
  // injected here so the theme gets applied on start
  private theme = inject(ThemeService);

  private ready = false;
  private lastTotal = 0;

  constructor() {
    // runs on start and every time someone logs in or out
    let previous: string | null | undefined;
    effect(() => {
      const userId = this.auth.userId();
      untracked(() => this.userChanged(userId, previous));
      previous = userId;
    });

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

  private userChanged(userId: string | null, previous: string | null | undefined): void {
    this.ready = false;

    if (!userId) {
      this.drinkService.reset().catch((err) => console.warn(err));
      if (previous) this.nav.navigateRoot('/login');
      return;
    }

    this.drinkService
      .load()
      .catch((err) => console.error('load failed', err))
      .finally(() => {
        // the loaded drinks should not count as "goal just reached"
        this.lastTotal = this.drinkService.todayTotal();
        this.ready = true;
      });
    this.auth.loadProfile().catch((err) => console.warn('profile', err));
    if (previous !== undefined) this.nav.navigateRoot('/tabs/heute');
  }
}
