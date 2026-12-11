import { Component, computed, inject } from '@angular/core';
import { AlertController, RefresherCustomEvent, ToastController } from '@ionic/angular/lazy';
import { DrinkService } from '../../services/drink.service';
import { NetworkService } from '../../services/network.service';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-heute',
  templateUrl: 'heute.page.html',
  styleUrls: ['heute.page.scss'],
  standalone: false,
})
export class HeutePage {
  drinkService = inject(DrinkService);
  network = inject(NetworkService);
  private toast = inject(ToastController);
  private alerts = inject(AlertController);

  quickAmounts = [250, 330, 500];

  private settings = inject(SettingsService);

  goal = computed(() => this.settings.settings().goalMl);
  total = this.drinkService.todayTotal;
  progress = computed(() => this.total() / this.goal());
  remaining = computed(() => Math.max(0, this.goal() - this.total()));

  async quickAdd(amount: number): Promise<void> {
    const water = this.drinkService.types().find((t) => t.name === 'Wasser') ?? this.drinkService.types()[0];
    if (!water) return;
    try {
      await this.drinkService.add({
        type_id: water.id,
        amount_ml: amount,
        drunk_at: new Date().toISOString(),
        note: null,
        photo_url: null,
      });
      const t = await this.toast.create({ message: `+${amount} ml Wasser`, duration: 1500, position: 'top' });
      await t.present();
    } catch (err) {
      console.error(err);
    }
  }

  async customAdd(): Promise<void> {
    const alert = await this.alerts.create({
      header: 'Andere Menge',
      message: 'Wie viel Wasser hast du getrunken?',
      inputs: [
        {
          name: 'amount',
          type: 'number',
          placeholder: 'Menge in ml, z.B. 594',
          min: 1,
          max: 5000,
          attributes: { inputmode: 'numeric' },
        },
      ],
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Hinzufügen', role: 'confirm' },
      ],
    });
    await alert.present();
    // open the keyboard right away
    alert.querySelector('input')?.focus();

    const { data, role } = await alert.onDidDismiss();
    if (role !== 'confirm') return;
    const amount = Math.round(Number(data?.values?.amount));
    if (!amount || amount < 1 || amount > 5000) {
      const t = await this.toast.create({
        message: 'Bitte eine Menge zwischen 1 und 5000 ml eingeben.',
        color: 'danger',
        duration: 2000,
        position: 'top',
      });
      await t.present();
      return;
    }
    await this.quickAdd(amount);
  }

  async refresh(event: RefresherCustomEvent): Promise<void> {
    try {
      await this.drinkService.load();
    } finally {
      event.target.complete();
    }
  }
}
