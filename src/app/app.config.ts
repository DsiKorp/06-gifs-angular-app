import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { provideHttpClient } from '@angular/common/http';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // FetchBackend es el backend por defecto desde Angular 22:  provideHttpClient(withFetch()) deprecated
    provideHttpClient(),
    {
      provide: LocationStrategy,
      useClass: HashLocationStrategy
    }
  ]
};
