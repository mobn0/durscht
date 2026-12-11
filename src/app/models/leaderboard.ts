export type Period = 'today' | 'week' | 'month';

export interface LeaderboardEntry {
  rank: number;
  username: string;
  total_ml: number;
  drink_count: number;
  is_me: boolean;
}
