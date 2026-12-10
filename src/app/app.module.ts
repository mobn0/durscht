import { registerLocaleData } from '@angular/common';
import localeDeCh from '@angular/common/locales/de-CH';
import { inject, LOCALE_ID, NgModule, provideAppInitializer } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular/lazy';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { DeviceService } from './services/device.service';
import { NetworkService } from './services/network.service';
import { SettingsService } from './services/settings.service';

registerLocaleData(localeDeCh);

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, IonicModule.forRoot(), AppRoutingModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: LOCALE_ID, useValue: 'de-CH' },
    provideAppInitializer(() => {
      const device = inject(DeviceService);
      const network = inject(NetworkService);
      const settings = inject(SettingsService);
      return Promise.all([device.init(), network.init(), settings.init()]);
    }),
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
