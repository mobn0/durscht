import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular/lazy';
import { DrinkItemComponent } from './drink-item/drink-item.component';
import { ProgressRingComponent } from './progress-ring/progress-ring.component';

@NgModule({
  imports: [CommonModule, IonicModule],
  declarations: [DrinkItemComponent, ProgressRingComponent],
  exports: [DrinkItemComponent, ProgressRingComponent],
})
export class ComponentsModule {}
