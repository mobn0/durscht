import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController, NavController, ToastController } from '@ionic/angular/lazy';
import { Drink } from '../../models/drink';
import { DrinkService } from '../../services/drink.service';
import { PhotoService } from '../../services/photo.service';
import { toLocalIso } from '../../utils/date';

@Component({
  selector: 'app-drink-form',
  templateUrl: 'drink-form.page.html',
  styleUrls: ['drink-form.page.scss'],
  standalone: false,
})
export class DrinkFormPage implements OnInit {
  private route = inject(ActivatedRoute);
  private nav = inject(NavController);
  private alert = inject(AlertController);
  private toast = inject(ToastController);
  private photoService = inject(PhotoService);
  drinkService = inject(DrinkService);

  presets = [150, 200, 250, 330, 500, 750];

  private chosenType = signal<number | null>(null);
  typeId = computed(() => this.chosenType() ?? this.drinkService.types()[0]?.id ?? null);
  amount: number | null = 250;
  drunkAt = toLocalIso(new Date());
  note = '';
  photo = signal<string | null>(null);
  saving = signal(false);
  editing = signal<Drink | null>(null);

  async ngOnInit(): Promise<void> {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    let drink = this.drinkService.getDrink(id);
    if (!drink) {
      // opened directly via url, list is not loaded yet
      await this.drinkService.load();
      drink = this.drinkService.getDrink(id);
    }
    if (!drink) {
      await this.showToast('Getränk nicht gefunden', 'danger');
      this.nav.navigateBack('/tabs/verlauf');
      return;
    }
    this.editing.set(drink);
    this.chosenType.set(drink.type_id);
    this.amount = drink.amount_ml;
    this.drunkAt = toLocalIso(new Date(drink.drunk_at));
    this.note = drink.note ?? '';
    this.photo.set(drink.photo_url);
  }

  selectType(id: number): void {
    this.chosenType.set(id);
  }

  async takePhoto(fromGallery = false): Promise<void> {
    try {
      const path = fromGallery ? await this.photoService.chooseFromGallery() : await this.photoService.takePhoto();
      if (path) this.photo.set(path);
    } catch (err) {
      // user cancelled or no permission
      console.warn('photo', err);
    }
  }

  removePhoto(): void {
    this.photo.set(null);
  }

  get valid(): boolean {
    return this.typeId() !== null && !!this.amount && this.amount > 0 && this.amount <= 5000;
  }

  async save(): Promise<void> {
    const typeId = this.typeId();
    if (!this.valid || typeId === null || !this.amount) return;
    this.saving.set(true);
    try {
      const values = {
        type_id: typeId,
        amount_ml: Math.round(this.amount),
        drunk_at: new Date(this.drunkAt).toISOString(),
        note: this.note.trim() || null,
        photo_url: this.photo(),
      };
      const existing = this.editing();
      if (existing) {
        await this.drinkService.update({ ...existing, ...values });
      } else {
        await this.drinkService.add(values);
      }
      await this.showToast('Gespeichert');
      this.nav.back();
    } catch (err) {
      console.error(err);
      await this.showToast('Speichern fehlgeschlagen', 'danger');
    } finally {
      this.saving.set(false);
    }
  }

  async confirmDelete(): Promise<void> {
    const drink = this.editing();
    if (!drink) return;
    const alert = await this.alert.create({
      header: 'Löschen?',
      message: 'Willst du dieses Getränk wirklich löschen?',
      buttons: [
        { text: 'Abbrechen', role: 'cancel' },
        { text: 'Löschen', role: 'destructive', handler: () => this.delete(drink.id) },
      ],
    });
    await alert.present();
  }

  private async delete(id: string): Promise<void> {
    try {
      await this.drinkService.remove(id);
      await this.showToast('Gelöscht');
      this.nav.back();
    } catch (err) {
      console.error(err);
      await this.showToast('Löschen fehlgeschlagen', 'danger');
    }
  }

  private async showToast(message: string, color = 'dark'): Promise<void> {
    const t = await this.toast.create({ message, color, duration: 1800, position: 'top' });
    await t.present();
  }
}
