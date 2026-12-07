import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { StatistikPageRoutingModule } from './statistik-routing.module';
import { StatistikPage } from './statistik.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, StatistikPageRoutingModule],
  declarations: [StatistikPage],
})
export class StatistikPageModule {}
