import { Component, computed, inject } from '@angular/core';
import { IonItemSliding, RefresherCustomEvent, ToastController } from '@ionic/angular/lazy';
import { Drink } from '../../models/drink';
import { DrinkService } from '../../services/drink.service';
import { dayKey, fromDayKey } from '../../utils/date';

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
  private toast = inject(ToastController);

  groups = computed<DayGroup[]>(() => {
    const map = new Map<string, Drink[]>();
    for (const drink of this.drinkService.drinks()) {
      const day = dayKey(drink.drunk_at);
      map.set(day, [...(map.get(day) ?? []), drink]);
    }
    return [...map.entries()].map(([day, drinks]) => ({
      day,
      date: fromDayKey(day),
      total: drinks.reduce((sum, d) => sum + d.amount_ml, 0),
      drinks,
    }));
  });

  async remove(drink: Drink, sliding: IonItemSliding): Promise<void> {
    await sliding.close();
    try {
      await this.drinkService.remove(drink.id);
      const t = await this.toast.create({ message: 'Gelöscht', duration: 1500, position: 'top' });
      await t.present();
    } catch (err) {
      console.error(err);
    }
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.drinkService.load();
    } finally {
      event.target.complete();
    }
  }
}
