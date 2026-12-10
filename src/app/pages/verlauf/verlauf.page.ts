import { Component, computed, inject } from '@angular/core';
import { RefresherCustomEvent } from '@ionic/angular/lazy';
import { Drink } from '../../models/drink';
import { DrinkService } from '../../services/drink.service';

interface DayGroup {
  day: string;
  date: Date;
  total: number;
  drinks: Drink[];
}

@Component({
  selector: 'app-verlauf',
  templateUrl: 'verlauf.page.html',
  styleUrls: ['verlauf.page.scss'],
  standalone: false,
})
export class VerlaufPage {
  drinkService = inject(DrinkService);

  groups = computed<DayGroup[]>(() => {
    const map = new Map<string, Drink[]>();
    for (const drink of this.drinkService.drinks()) {
      const day = drink.drunk_at.slice(0, 10);
      map.set(day, [...(map.get(day) ?? []), drink]);
    }
    return [...map.entries()].map(([day, drinks]) => ({
      day,
      date: new Date(day),
      total: drinks.reduce((sum, d) => sum + d.amount_ml, 0),
      drinks,
    }));
  });

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.drinkService.load();
    } finally {
      event.target.complete();
    }
  }
}
