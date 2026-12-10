import { Component, inject } from '@angular/core';
import { ToastController } from '@ionic/angular/lazy';
import { DrinkService } from './services/drink.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private drinkService = inject(DrinkService);
  private toast = inject(ToastController);

  constructor() {
    this.drinkService.load().catch((err) => console.error('load failed', err));
    this.drinkService.syncError$.subscribe(async (message) => {
      const t = await this.toast.create({ message, color: 'danger', duration: 3000, position: 'top' });
      await t.present();
    });
  }
}
