import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DrinkFormPage } from './drink-form.page';

const routes: Routes = [
  {
    path: '',
    component: DrinkFormPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DrinkFormPageRoutingModule {}
