import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RanglistePage } from './rangliste.page';

const routes: Routes = [
  {
    path: '',
    component: RanglistePage,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class RanglistePageRoutingModule {}
