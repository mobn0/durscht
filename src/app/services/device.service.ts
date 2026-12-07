import { Injectable } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { uuid } from '../utils/uuid';

@Injectable({
  providedIn: 'root',
})
export class DeviceService {
  private deviceId = '';

  get id(): string {
    return this.deviceId;
  }

  // every installation gets its own id, used instead of a login
  async init(): Promise<void> {
    const { value } = await Preferences.get({ key: 'device_id' });
    if (value) {
      this.deviceId = value;
      return;
    }
    this.deviceId = uuid();
    await Preferences.set({ key: 'device_id', value: this.deviceId });
  }
}
