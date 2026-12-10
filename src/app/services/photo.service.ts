import { inject, Injectable } from '@angular/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';
import { environment } from '../../environments/environment';
import { uuid } from '../utils/uuid';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

const BUCKET = 'drink-photos';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
  private supabase = inject(SupabaseService);
  private auth = inject(AuthService);

  // returns a path that can be used as <img src>
  async takePhoto(): Promise<string | null> {
    const result = await Camera.takePhoto({
      quality: 70,
      targetWidth: 1024,
      targetHeight: 1024,
      correctOrientation: true,
    });
    return result.webPath ?? null;
  }

  async chooseFromGallery(): Promise<string | null> {
    const { results } = await Camera.chooseFromGallery({
      mediaType: MediaTypeSelection.Photo,
      limit: 1,
      quality: 70,
      targetWidth: 1024,
    });
    return results[0]?.webPath ?? null;
  }

  isUploaded(url: string): boolean {
    return url.startsWith(environment.supabaseUrl);
  }

  async toDataUrl(localPath: string): Promise<string> {
    const blob = await (await fetch(localPath)).blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  // uploads a local photo (webPath, blob: or data: url) and returns the public url
  async upload(localPath: string): Promise<string> {
    const blob = await (await fetch(localPath)).blob();
    const type = blob.type || 'image/jpeg';
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : 'jpg';
    // every user has an own folder, the storage policy checks that
    const name = `${this.auth.userId()}/${uuid()}.${ext}`;

    const storage = this.supabase.client.storage.from(BUCKET);
    const { error } = await storage.upload(name, blob, { contentType: type });
    if (error) throw error;
    return storage.getPublicUrl(name).data.publicUrl;
  }
}
