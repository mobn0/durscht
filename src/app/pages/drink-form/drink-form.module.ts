import { IonicModule } from '@ionic/angular/lazy';
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { DrinkFormPageRoutingModule } from './drink-form-routing.module';
import { DrinkFormPage } from './drink-form.page';

@NgModule({
  imports: [IonicModule, CommonModule, FormsModule, DrinkFormPageRoutingModule],
  declarations: [DrinkFormPage],
})
export class DrinkFormPageModule {}
