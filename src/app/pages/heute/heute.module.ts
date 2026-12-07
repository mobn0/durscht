import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ComponentsModule } from '../../components/components.module';
import { HeutePageRoutingModule } from './heute-routing.module';
import { HeutePage } from './heute.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, ComponentsModule, HeutePageRoutingModule],
  declarations: [HeutePage],
})
export class HeutePageModule {}
