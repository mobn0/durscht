import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VerlaufPage } from './verlauf.page';

const routes: Routes = [
  {
    path: '',
    component: VerlaufPage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class VerlaufPageRoutingModule {}
