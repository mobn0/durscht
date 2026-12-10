import { computed, inject, Injectable, signal } from '@angular/core';
import { Drink, DrinkInput, DrinkType } from '../models/drink';
import { daysAgo, isToday } from '../utils/date';
import { uuid } from '../utils/uuid';
import { DeviceService } from './device.service';
import { PhotoService } from './photo.service';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root',
})
export class DrinkService {
  private supabase = inject(SupabaseService);
  private device = inject(DeviceService);
  private photos = inject(PhotoService);

  readonly drinks = signal<Drink[]>([]);
  readonly types = signal<DrinkType[]>([]);
  readonly loading = signal(false);

  readonly todayDrinks = computed(() => this.drinks().filter((d) => isToday(d.drunk_at)));
  readonly todayTotal = computed(() => this.todayDrinks().reduce((sum, d) => sum + d.amount_ml, 0));

  typeById(id: number): DrinkType | undefined {
    return this.types().find((t) => t.id === id);
  }

  async load(): Promise<void> {
    this.loading.set(true);
    try {
      await Promise.all([this.loadTypes(), this.loadDrinks()]);
    } finally {
      this.loading.set(false);
    }
  }

  private async loadTypes(): Promise<void> {
    const { data, error } = await this.supabase.client.from('drink_types').select('*').order('sort');
    if (error) throw error;
    this.types.set(data ?? []);
  }

  private async loadDrinks(): Promise<void> {
    const { data, error } = await this.supabase.client
      .from('drinks')
      .select('*')
      .gte('drunk_at', daysAgo(90).toISOString())
      .order('drunk_at', { ascending: false });
    if (error) throw error;
    this.drinks.set(data ?? []);
  }

  getDrink(id: string): Drink | undefined {
    return this.drinks().find((d) => d.id === id);
  }

  async add(input: DrinkInput): Promise<Drink> {
    const drink: Drink = { ...input, id: uuid(), device_id: this.device.id };
    drink.photo_url = await this.uploadPhoto(drink.photo_url);
    const { error } = await this.supabase.client.from('drinks').insert(drink);
    if (error) throw error;
    this.drinks.update((list) => sortDrinks([drink, ...list]));
    return drink;
  }

  async update(drink: Drink): Promise<void> {
    drink = { ...drink, photo_url: await this.uploadPhoto(drink.photo_url) };
    const { error } = await this.supabase.client
      .from('drinks')
      .update({
        type_id: drink.type_id,
        amount_ml: drink.amount_ml,
        drunk_at: drink.drunk_at,
        note: drink.note,
        photo_url: drink.photo_url,
      })
      .eq('id', drink.id);
    if (error) throw error;
    this.drinks.update((list) => sortDrinks(list.map((d) => (d.id === drink.id ? drink : d))));
  }

  async remove(id: string): Promise<void> {
    const { error } = await this.supabase.client.from('drinks').delete().eq('id', id);
    if (error) throw error;
    this.drinks.update((list) => list.filter((d) => d.id !== id));
  }

  private async uploadPhoto(url: string | null): Promise<string | null> {
    if (!url || this.photos.isUploaded(url)) return url;
    return this.photos.upload(url);
  }
}

function sortDrinks(list: Drink[]): Drink[] {
  return [...list].sort((a, b) => b.drunk_at.localeCompare(a.drunk_at));
}
