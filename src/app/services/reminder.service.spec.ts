import { ReminderService } from './reminder.service';
import { Settings } from './settings.service';

describe('ReminderService', () => {
  const service = new ReminderService();
  const base: Settings = {
    goalMl: 2000,
    remindersEnabled: true,
    reminderInterval: 2,
    reminderStart: 8,
    reminderEnd: 20,
    darkMode: null,
  };

  it('calculates the reminder hours', () => {
    expect(service.reminderHours(base)).toEqual([8, 10, 12, 14, 16, 18, 20]);
    expect(service.reminderHours({ ...base, reminderInterval: 3, reminderEnd: 18 })).toEqual([8, 11, 14, 17]);
  });
});
