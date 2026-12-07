import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { VerlaufPageRoutingModule } from './verlauf-routing.module';
import { VerlaufPage } from './verlauf.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, VerlaufPageRoutingModule],
  declarations: [VerlaufPage],
})
export class VerlaufPageModule {}
