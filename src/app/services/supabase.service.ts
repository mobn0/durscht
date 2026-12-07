import { inject, Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';
import { DeviceService } from './device.service';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private device = inject(DeviceService);
  private supabase?: SupabaseClient;

  get client(): SupabaseClient {
    if (!this.supabase) {
      // the row level security policies check the x-device-id header
      this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey, {
        global: { headers: { 'x-device-id': this.device.id } },
        auth: { persistSession: false },
      });
    }
    return this.supabase;
  }
}
