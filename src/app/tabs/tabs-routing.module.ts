import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: TabsPage,
    children: [
      {
        path: 'heute',
        loadChildren: () => import('../pages/heute/heute.module').then((m) => m.HeutePageModule),
      },
      {
        path: 'verlauf',
        loadChildren: () => import('../pages/verlauf/verlauf.module').then((m) => m.VerlaufPageModule),
      },
      {
        path: 'rangliste',
        loadChildren: () => import('../pages/rangliste/rangliste.module').then((m) => m.RanglistePageModule),
      },
      {
        path: 'statistik',
        loadChildren: () => import('../pages/statistik/statistik.module').then((m) => m.StatistikPageModule),
      },
      {
        path: 'einstellungen',
        loadChildren: () =>
          import('../pages/einstellungen/einstellungen.module').then((m) => m.EinstellungenPageModule),
      },
      {
        path: '',
        redirectTo: '/tabs/heute',
        pathMatch: 'full',
      },
    ],
  },
  {
    path: '',
    redirectTo: '/tabs/heute',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
})
export class TabsPageRoutingModule {}
