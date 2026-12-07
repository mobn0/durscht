import { Component, computed, inject, signal } from '@angular/core';
import { NavController, ToastController } from '@ionic/angular/lazy';
import { DrinkService } from '../../services/drink.service';
import { toLocalIso } from '../../utils/date';

@Component({
  selector: 'app-drink-form',
  templateUrl: 'drink-form.page.html',
  styleUrls: ['drink-form.page.scss'],
  standalone: false,
})
export class DrinkFormPage {
  private nav = inject(NavController);
  private toast = inject(ToastController);
  drinkService = inject(DrinkService);

  presets = [150, 200, 250, 330, 500, 750];

  private chosenType = signal<number | null>(null);
  typeId = computed(() => this.chosenType() ?? this.drinkService.types()[0]?.id ?? null);
  amount: number | null = 250;
  drunkAt = toLocalIso(new Date());
  note = '';
  saving = signal(false);

  selectType(id: number): void {
    this.chosenType.set(id);
  }

  get valid(): boolean {
    return this.typeId() !== null && !!this.amount && this.amount > 0 && this.amount <= 5000;
  }

  async save(): Promise<void> {
    const typeId = this.typeId();
    if (!this.valid || typeId === null || !this.amount) return;
    this.saving.set(true);
    try {
      await this.drinkService.add({
        type_id: typeId,
        amount_ml: Math.round(this.amount),
        drunk_at: new Date(this.drunkAt).toISOString(),
        note: this.note.trim() || null,
        photo_url: null,
      });
      await this.showToast('Gespeichert');
      this.nav.back();
    } catch (err) {
      console.error(err);
      await this.showToast('Speichern fehlgeschlagen', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  private async showToast(message: string, color = 'dark'): Promise<void> {
    const t = await this.toast.create({ message, color, duration: 1800, position: 'top' });
    await t.present();
  }
}
