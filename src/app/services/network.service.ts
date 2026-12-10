import { computed, Injectable, signal } from '@angular/core';
import { ConnectionStatus, ConnectionType, Network } from '@capacitor/network';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NetworkService {
  readonly connected = signal(true);
  readonly type = signal<ConnectionType>('unknown');
  readonly reconnected$ = new Subject<void>();

  readonly label = computed(() => {
    if (!this.connected()) return 'Offline';
    switch (this.type()) {
      case 'wifi':
        return 'WLAN';
      case 'cellular':
        return 'Mobilfunk';
      default:
        return 'Online';
    }
  });

  async init(): Promise<void> {
    this.apply(await Network.getStatus());
    await Network.addListener('networkStatusChange', (status) => this.apply(status));
  }

  private apply(status: ConnectionStatus): void {
    const wasOffline = !this.connected();
    this.connected.set(status.connected);
    this.type.set(status.connectionType);
    if (wasOffline && status.connected) {
      this.reconnected$.next();
    }
  }
}
