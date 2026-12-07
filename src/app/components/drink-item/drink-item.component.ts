import { Component, input } from '@angular/core';
import { Drink, DrinkType } from '../../models/drink';

@Component({
  selector: 'app-drink-item',
  templateUrl: './drink-item.component.html',
  styleUrls: ['./drink-item.component.scss'],
  standalone: false,
})
export class DrinkItemComponent {
  drink = input.required<Drink>();
  type = input<DrinkType>();
}
