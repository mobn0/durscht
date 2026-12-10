import { Injectable } from '@angular/core';
import { Camera, MediaTypeSelection } from '@capacitor/camera';

@Injectable({
  providedIn: 'root',
})
export class PhotoService {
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
}
