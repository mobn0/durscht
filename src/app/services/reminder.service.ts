import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { LocalNotificationSchema, LocalNotifications } from '@capacitor/local-notifications';
import { Settings } from './settings.service';

const REMINDER_ID_START = 100;
const GOAL_ID = 1;

const MESSAGES = [
  'Zeit für ein Glas Wasser!',
  'Hesch scho öppis trunke?',
  'Dein Körper hat Durscht.',
  'Kurze Trinkpause?',
];

@Injectable({
  providedIn: 'root',
})
export class ReminderService {
  async requestPermission(): Promise<boolean> {
    try {
      let { display } = await LocalNotifications.checkPermissions();
      if (display !== 'granted') {
        display = (await LocalNotifications.requestPermissions()).display;
      }
      return display === 'granted';
    } catch (err) {
      console.warn('notifications not available', err);
      return false;
    }
  }

  reminderHours(settings: Settings): number[] {
    const hours: number[] = [];
    for (let h = settings.reminderStart; h <= settings.reminderEnd; h += Math.max(1, settings.reminderInterval)) {
      hours.push(h);
    }
    return hours;
  }

  async schedule(settings: Settings): Promise<void> {
    await this.cancelReminders();
    if (!settings.remindersEnabled) return;
    if (!(await this.requestPermission())) return;

    const web = Capacitor.getPlatform() === 'web';
    const now = new Date();
    const notifications: LocalNotificationSchema[] = [];

    this.reminderHours(settings).forEach((hour, i) => {
      const base = {
        id: REMINDER_ID_START + i,
        title: 'durscht',
        body: MESSAGES[i % MESSAGES.length],
      };
      if (web) {
        // the web plugin has no repeating schedule, so only the rest of today
        const at = new Date();
        at.setHours(hour, 0, 0, 0);
        if (at > now) notifications.push({ ...base, schedule: { at } });
      } else {
        notifications.push({ ...base, schedule: { on: { hour, minute: 0 }, allowWhileIdle: true } });
      }
    });

    if (notifications.length > 0) {
      await LocalNotifications.schedule({ notifications });
    }
  }

  async notifyGoalReached(goalMl: number): Promise<void> {
    if (!(await this.requestPermission())) return;
    await LocalNotifications.schedule({
      notifications: [
        {
          id: GOAL_ID,
          title: 'Ziel erreicht!',
          body: `Du hast heute schon ${goalMl} ml getrunken. Stark!`,
        },
      ],
    });
  }

  private async cancelReminders(): Promise<void> {
    try {
      const { notifications } = await LocalNotifications.getPending();
      const ids = notifications.filter((n) => n.id >= REMINDER_ID_START).map((n) => ({ id: n.id }));
      if (ids.length > 0) {
        await LocalNotifications.cancel({ notifications: ids });
      }
    } catch (err) {
      console.warn('cancel reminders failed', err);
    }
  }
}
