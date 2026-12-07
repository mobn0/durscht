import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EinstellungenPageRoutingModule } from './einstellungen-routing.module';
import { EinstellungenPage } from './einstellungen.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, EinstellungenPageRoutingModule],
  declarations: [EinstellungenPage],
})
export class EinstellungenPageModule {}
