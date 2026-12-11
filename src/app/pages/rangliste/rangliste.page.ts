import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RefresherCustomEvent } from '@ionic/angular/lazy';
import { LeaderboardEntry, Period } from '../../models/leaderboard';
import { DrinkService } from '../../services/drink.service';
import { LeaderboardService } from '../../services/leaderboard.service';
import { NetworkService } from '../../services/network.service';
import { errorMessage } from '../../utils/errors';

const AVATAR_COLORS = ['#1677d9', '#12a5c9', '#6a5ae0', '#22a861', '#e5484d', '#fb8c00', '#795548'];

@Component({
  selector: 'app-rangliste',
  templateUrl: 'rangliste.page.html',
  styleUrls: ['rangliste.page.scss'],
  standalone: false,
})
export class RanglistePage {
  private leaderboard = inject(LeaderboardService);
  private drinkService = inject(DrinkService);
  network = inject(NetworkService);

  period = signal<Period>('week');
  waterOnly = signal(true);
  entries = signal<LeaderboardEntry[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // podium order: 2nd, 1st, 3rd
  podium = computed(() => {
    const [first, second, third] = this.entries();
    return [
      { entry: second, place: 2 },
      { entry: first, place: 1 },
      { entry: third, place: 3 },
    ].filter((p) => p.entry);
  });
  rest = computed(() => this.entries().slice(3));
  me = computed(() => this.entries().find((e) => e.is_me));

  private request = 0;

  constructor() {
    this.network.reconnected$.pipe(takeUntilDestroyed()).subscribe(() => this.refresh());
  }

  ionViewWillEnter(): void {
    this.refresh();
  }

  setPeriod(period: Period): void {
    this.period.set(period);
    this.refresh();
  }

  setWaterOnly(waterOnly: boolean): void {
    this.waterOnly.set(waterOnly);
    this.refresh();
  }

  async refresh(event?: RefresherCustomEvent): Promise<void> {
    if (!this.network.connected()) {
      await event?.target.complete();
      return;
    }
    // if you switch quickly only the last answer counts
    const request = ++this.request;
    this.loading.set(true);
    this.error.set(null);
    try {
      // own drinks that are not uploaded yet should count too
      await this.drinkService.sync();
      const entries = await this.leaderboard.load(this.period(), this.waterOnly());
      if (request === this.request) this.entries.set(entries);
    } catch (err) {
      console.warn('leaderboard', err);
      if (request === this.request) this.error.set(errorMessage(err));
    } finally {
      if (request === this.request) this.loading.set(false);
      await event?.target.complete();
    }
  }

  liters(ml: number): string {
    return (ml / 1000).toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' l';
  }

  initial(name: string): string {
    return name.charAt(0).toUpperCase();
  }

  // every name always gets the same color
  avatarColor(name: string): string {
    let hash = 0;
    for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
  }
}
