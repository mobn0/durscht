import { Component, computed, inject, signal } from '@angular/core';
import { DrinkService } from '../../services/drink.service';
import { SettingsService } from '../../services/settings.service';
import { dayKey, daysAgo } from '../../utils/date';

interface DayStat {
  key: string;
  date: Date;
  total: number;
}

@Component({
  selector: 'app-statistik',
  templateUrl: 'statistik.page.html',
  styleUrls: ['statistik.page.scss'],
  standalone: false,
})
export class StatistikPage {
  private drinkService = inject(DrinkService);
  private settings = inject(SettingsService);

  range = signal<7 | 30>(7);
  goal = computed(() => this.settings.settings().goalMl);

  private totalsByDay = computed(() => {
    const map = new Map<string, number>();
    for (const d of this.drinkService.drinks()) {
      const key = dayKey(d.drunk_at);
      map.set(key, (map.get(key) ?? 0) + d.amount_ml);
    }
    return map;
  });

  days = computed<DayStat[]>(() => {
    const totals = this.totalsByDay();
    const result: DayStat[] = [];
    for (let i = this.range() - 1; i >= 0; i--) {
      const date = daysAgo(i);
      const key = dayKey(date);
      result.push({ key, date, total: totals.get(key) ?? 0 });
    }
    return result;
  });

  // highest bar or the goal, whatever is bigger
  chartMax = computed(() => Math.max(this.goal(), ...this.days().map((d) => d.total)));
  goalLine = computed(() => (this.goal() / this.chartMax()) * 100);

  average = computed(() => {
    const days = this.days();
    return Math.round(days.reduce((sum, d) => sum + d.total, 0) / days.length);
  });

  total = computed(() => this.days().reduce((sum, d) => sum + d.total, 0));
  goalDays = computed(() => this.days().filter((d) => d.total >= this.goal()).length);

  streak = computed(() => {
    const totals = this.totalsByDay();
    let count = 0;
    // today only counts once the goal is reached, otherwise start at yesterday
    let i = (totals.get(dayKey(new Date())) ?? 0) >= this.goal() ? 0 : 1;
    while ((totals.get(dayKey(daysAgo(i))) ?? 0) >= this.goal()) {
      count++;
      i++;
    }
    return count;
  });

  byType = computed(() => {
    const from = daysAgo(this.range() - 1).getTime();
    const map = new Map<number, number>();
    for (const d of this.drinkService.drinks()) {
      if (new Date(d.drunk_at).getTime() < from) continue;
      map.set(d.type_id, (map.get(d.type_id) ?? 0) + d.amount_ml);
    }
    const sum = [...map.values()].reduce((a, b) => a + b, 0);
    return [...map.entries()]
      .map(([typeId, ml]) => ({
        type: this.drinkService.typeById(typeId),
        ml,
        percent: sum ? (ml / sum) * 100 : 0,
      }))
      .sort((a, b) => b.ml - a.ml);
  });

  setRange(value: string | number | undefined): void {
    this.range.set(Number(value) === 30 ? 30 : 7);
  }

  barHeight(total: number): number {
    return (total / this.chartMax()) * 100;
  }
}
