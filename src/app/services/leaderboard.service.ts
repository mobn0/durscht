import { inject, Injectable } from '@angular/core';
import { LeaderboardEntry, Period } from '../models/leaderboard';
import { SupabaseService } from './supabase.service';

// start of the period in local time, the week starts on monday
export function periodStart(period: Period, now = new Date()): Date {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === 'week') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
  if (period === 'month') start.setDate(1);
  return start;
}

@Injectable({
  providedIn: 'root',
})
export class LeaderboardService {
  private supabase = inject(SupabaseService);

  // the leaderboard function in the database adds up the drinks of all users
  async load(period: Period, waterOnly: boolean): Promise<LeaderboardEntry[]> {
    const { data, error } = await this.supabase.client.rpc('leaderboard', {
      since: periodStart(period).toISOString(),
      water_only: waterOnly,
    });
    if (error) throw error;
    return ((data ?? []) as LeaderboardEntry[]).map((row) => ({
      ...row,
      rank: Number(row.rank),
      total_ml: Number(row.total_ml),
      drink_count: Number(row.drink_count),
    }));
  }
}
