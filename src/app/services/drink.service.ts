import { computed, inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { Drink, DrinkInput, DrinkType } from '../models/drink';
import { daysAgo, isToday } from '../utils/date';
import { isNetworkError } from '../utils/errors';
import { uuid } from '../utils/uuid';
import { AuthService } from './auth.service';
import { NetworkService } from './network.service';
import { PhotoService } from './photo.service';
import { StorageService } from './storage.service';
import { SupabaseService } from './supabase.service';

type QueueOp = { kind: 'upsert'; drink: Drink } | { kind: 'delete'; id: string };

const DRINKS_KEY = 'drinks_cache';
const TYPES_KEY = 'types_cache';
const QUEUE_KEY = 'drink_queue';
const OWNER_KEY = 'cache_owner';

@Injectable({
  providedIn: 'root',
})
export class DrinkService {
  private supabase = inject(SupabaseService);
  private auth = inject(AuthService);
  private photos = inject(PhotoService);
  private network = inject(NetworkService);
  private storage = inject(StorageService);

  readonly drinks = signal<Drink[]>([]);
  readonly types = signal<DrinkType[]>([]);
  readonly loading = signal(false);
  readonly queue = signal<QueueOp[]>([]);
  readonly pendingCount = computed(() => this.queue().length);
  readonly syncError$ = new Subject<string>();

  readonly todayDrinks = computed(() => this.drinks().filter((d) => isToday(d.drunk_at)));
  readonly todayTotal = computed(() => this.todayDrinks().reduce((sum, d) => sum + d.amount_ml, 0));

  private restored = false;
  private syncing = false;

  constructor() {
    this.network.reconnected$.subscribe(() => {
      if (!this.auth.userId()) return;
      this.load().catch((err) => console.warn('reload after reconnect failed', err));
    });
  }

  typeById(id: number): DrinkType | undefined {
    return this.types().find((t) => t.id === id);
  }

  getDrink(id: string): Drink | undefined {
    return this.drinks().find((d) => d.id === id);
  }

  async load(): Promise<void> {
    if (!this.auth.userId()) return;
    if (!this.restored) {
      await this.restoreCache();
    }
    if (!this.network.connected()) return;

    this.loading.set(true);
    try {
      await this.sync();
      const [types, drinks] = await Promise.all([this.fetchTypes(), this.fetchDrinks()]);
      this.types.set(types);
      // changes that are not synced yet stay visible
      this.drinks.set(sortDrinks(this.applyQueue(drinks)));
      await this.saveCache();
    } finally {
      this.loading.set(false);
    }
  }

  async add(input: DrinkInput): Promise<Drink> {
    const drink: Drink = {
      ...input,
      id: uuid(),
      user_id: this.auth.userId() ?? undefined,
      photo_url: await this.storablePhoto(input.photo_url),
    };
    this.drinks.update((list) => sortDrinks([drink, ...list]));
    await this.enqueue({ kind: 'upsert', drink });
    return drink;
  }

  async update(drink: Drink): Promise<void> {
    drink = { ...drink, photo_url: await this.storablePhoto(drink.photo_url) };
    this.drinks.update((list) => sortDrinks(list.map((d) => (d.id === drink.id ? drink : d))));
    await this.enqueue({ kind: 'upsert', drink });
  }

  async remove(id: string): Promise<void> {
    this.drinks.update((list) => list.filter((d) => d.id !== id));
    await this.enqueue({ kind: 'delete', id });
  }

  // after logout: nothing of the old account stays on the device
  async reset(): Promise<void> {
    this.drinks.set([]);
    this.queue.set([]);
    this.restored = false;
    await this.storage.remove(DRINKS_KEY, QUEUE_KEY, OWNER_KEY);
  }

  // sends all queued changes to supabase, stops if the network is gone
  async sync(): Promise<void> {
    if (this.syncing || !this.network.connected() || !this.auth.userId()) return;
    this.syncing = true;
    try {
      while (this.queue().length > 0) {
        const op = this.queue()[0];
        try {
          await this.push(op);
        } catch (err) {
          if (isNetworkError(err)) return;
          console.error('sync failed', op, err);
          this.syncError$.next('Ein Eintrag konnte nicht gespeichert werden.');
        }
        this.queue.update((q) => q.slice(1));
        await this.storage.set(QUEUE_KEY, this.queue());
      }
    } finally {
      this.syncing = false;
    }
  }

  private async enqueue(op: QueueOp): Promise<void> {
    this.queue.update((q) => [...q, op]);
    await Promise.all([this.storage.set(QUEUE_KEY, this.queue()), this.saveCache()]);
    this.sync().catch((err) => console.warn('sync', err));
  }

  private async push(op: QueueOp): Promise<void> {
    const client = this.supabase.client;
    if (op.kind === 'delete') {
      const { error } = await client.from('drinks').delete().eq('id', op.id);
      if (error) throw error;
      return;
    }

    let drink = op.drink;
    if (drink.photo_url && !this.photos.isUploaded(drink.photo_url)) {
      const url = await this.photos.upload(drink.photo_url);
      drink = { ...drink, photo_url: url };
      this.replacePhoto(drink.id, url);
      await this.saveCache();
    }

    // user_id is filled in by the database (default auth.uid())
    const { error } = await client.from('drinks').upsert({
      id: drink.id,
      type_id: drink.type_id,
      amount_ml: drink.amount_ml,
      drunk_at: drink.drunk_at,
      note: drink.note,
      photo_url: drink.photo_url,
    });
    if (error) throw error;
  }

  private replacePhoto(id: string, url: string): void {
    this.drinks.update((list) => list.map((d) => (d.id === id ? { ...d, photo_url: url } : d)));
    this.queue.update((q) =>
      q.map((o) => (o.kind === 'upsert' && o.drink.id === id ? { ...o, drink: { ...o.drink, photo_url: url } } : o)),
    );
  }

  // local photo paths (blob:) don't survive an app restart, so keep them as data url until uploaded
  private async storablePhoto(url: string | null): Promise<string | null> {
    if (!url || url.startsWith('data:') || this.photos.isUploaded(url)) return url;
    return this.photos.toDataUrl(url);
  }

  private applyQueue(drinks: Drink[]): Drink[] {
    let result = drinks;
    for (const op of this.queue()) {
      if (op.kind === 'delete') {
        result = result.filter((d) => d.id !== op.id);
      } else {
        result = [op.drink, ...result.filter((d) => d.id !== op.drink.id)];
      }
    }
    return result;
  }

  private async fetchTypes(): Promise<DrinkType[]> {
    const { data, error } = await this.supabase.client.from('drink_types').select('*').order('sort');
    if (error) throw error;
    return data ?? [];
  }

  private async fetchDrinks(): Promise<Drink[]> {
    const { data, error } = await this.supabase.client
      .from('drinks')
      .select('*')
      .gte('drunk_at', daysAgo(90).toISOString())
      .order('drunk_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  }

  private async restoreCache(): Promise<void> {
    // the cache belongs to one account, if someone else logs in it gets thrown away
    const owner = await this.storage.get<string | null>(OWNER_KEY, null);
    if (owner !== this.auth.userId()) {
      await this.storage.remove(DRINKS_KEY, QUEUE_KEY);
      await this.storage.set(OWNER_KEY, this.auth.userId());
    }

    const [drinks, types, queue] = await Promise.all([
      this.storage.get<Drink[]>(DRINKS_KEY, []),
      this.storage.get<DrinkType[]>(TYPES_KEY, []),
      this.storage.get<QueueOp[]>(QUEUE_KEY, []),
    ]);
    this.drinks.set(drinks);
    this.types.set(types);
    this.queue.set(queue);
    this.restored = true;
  }

  private async saveCache(): Promise<void> {
    await Promise.all([this.storage.set(DRINKS_KEY, this.drinks()), this.storage.set(TYPES_KEY, this.types())]);
  }
}

function sortDrinks(list: Drink[]): Drink[] {
  return [...list].sort((a, b) => b.drunk_at.localeCompare(a.drunk_at));
}
