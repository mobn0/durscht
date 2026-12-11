import { periodStart } from './leaderboard.service';

describe('periodStart', () => {
  // wednesday 9.12.2026, 15:30
  const now = new Date(2026, 11, 9, 15, 30);

  it('starts today at midnight', () => {
    expect(periodStart('today', now)).toEqual(new Date(2026, 11, 9));
  });

  it('starts the week on monday', () => {
    expect(periodStart('week', now)).toEqual(new Date(2026, 11, 7));
    // sunday still belongs to the week that started on monday
    expect(periodStart('week', new Date(2026, 11, 13, 22))).toEqual(new Date(2026, 11, 7));
  });

  it('starts the month on the first', () => {
    expect(periodStart('month', now)).toEqual(new Date(2026, 11, 1));
  });
});
