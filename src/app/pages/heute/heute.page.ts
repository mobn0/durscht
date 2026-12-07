import { Component, computed, inject, signal } from '@angular/core';
import { RefresherCustomEvent } from '@ionic/angular/lazy';
import { DrinkService } from '../../services/drink.service';

@Component({
  selector: 'app-heute',
  templateUrl: 'heute.page.html',
  styleUrls: ['heute.page.scss'],
  standalone: false,
})
export class HeutePage {
  drinkService = inject(DrinkService);

  goal = signal(2000);
  total = this.drinkService.todayTotal;
  progress = computed(() => this.total() / this.goal());
  remaining = computed(() => Math.max(0, this.goal() - this.total()));

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.drinkService.load();
    } finally {
      event.target.complete();
    }
  }
}
