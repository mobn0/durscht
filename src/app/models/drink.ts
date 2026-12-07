export interface DrinkType {
  id: number;
  name: string;
  icon: string;
  color: string;
  sort: number;
}

export interface Drink {
  id: string;
  created_at?: string;
  device_id: string;
  type_id: number;
  amount_ml: number;
  drunk_at: string;
  note: string | null;
  photo_url: string | null;
}

export type DrinkInput = Pick<Drink, 'type_id' | 'amount_ml' | 'drunk_at' | 'note' | 'photo_url'>;
