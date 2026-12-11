import { dayKey, daysAgo, fromDayKey, isToday, toLocalIso } from './date';

describe('date utils', () => {
  it('dayKey uses the local day', () => {
    expect(dayKey(new Date(2026, 11, 10, 0, 30))).toBe('2026-12-10');
    expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  });

  it('fromDayKey is the opposite of dayKey', () => {
    const date = fromDayKey('2026-12-11');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getDate()).toBe(11);
    expect(dayKey(date)).toBe('2026-12-11');
  });

  it('isToday', () => {
    expect(isToday(new Date().toISOString())).toBe(true);
    expect(isToday(daysAgo(1).toISOString())).toBe(false);
  });

  it('toLocalIso has no timezone', () => {
    expect(toLocalIso(new Date(2026, 11, 10, 9, 5))).toBe('2026-12-10T09:05:00');
  });
});
