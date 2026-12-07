import { Component, inject } from '@angular/core';
import { DrinkService } from './services/drink.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private drinkService = inject(DrinkService);

  constructor() {
    this.drinkService.load().catch((err) => console.error('load failed', err));
  }
}
