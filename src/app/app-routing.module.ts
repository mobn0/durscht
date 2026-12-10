import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { authGuard, guestGuard } from './guards/auth.guard';

const routes: Routes = [
  {
    path: 'login',
    canMatch: [guestGuard],
    loadChildren: () => import('./pages/login/login.module').then(m => m.LoginPageModule)
  },
  {
    path: '',
    canMatch: [authGuard],
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'drink/new',
    canMatch: [authGuard],
    loadChildren: () => import('./pages/drink-form/drink-form.module').then(m => m.DrinkFormPageModule)
  },
  {
    path: 'drink/:id',
    canMatch: [authGuard],
    loadChildren: () => import('./pages/drink-form/drink-form.module').then(m => m.DrinkFormPageModule)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule {}
