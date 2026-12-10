import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';

const routes: Routes = [
  {
    path: '',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'drink/new',
    loadChildren: () => import('./pages/drink-form/drink-form.module').then(m => m.DrinkFormPageModule)
  },
  {
    path: 'drink/:id',
    loadChildren: () => import('./pages/drink-form/drink-form.module').then(m => m.DrinkFormPageModule)
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
