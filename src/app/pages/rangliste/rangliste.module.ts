import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { RanglistePageRoutingModule } from './rangliste-routing.module';
import { RanglistePage } from './rangliste.page';

@NgModule({
  imports: [IonicModule, CommonModule, RanglistePageRoutingModule],
  declarations: [RanglistePage],
})
export class RanglistePageModule {}
