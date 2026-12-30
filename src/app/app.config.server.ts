import { ApplicationConfig, TransferState, inject, mergeApplicationConfig, provideEnvironmentInitializer } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE, API_BASE_KEY, publicApiBase, serverApiBase } from './core/api/public-api';
import { SITE_ORIGIN, SITE_ORIGIN_KEY, parseOrigin } from './core/config/site.config';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    {
      provide: SITE_ORIGIN,
      useFactory: () => {
        const origin = parseOrigin(process.env['SITE_URL']);
        inject(TransferState).set(SITE_ORIGIN_KEY, origin);
        return origin;
      },
    },
    {
      provide: API_BASE,
      useFactory: () => {
        inject(TransferState).set(API_BASE_KEY, publicApiBase(process.env));
        return serverApiBase(process.env);
      },
    },
    // On every page, also one that reads nothing itself: the visitor may open a form from there.
    provideEnvironmentInitializer(() => { inject(API_BASE); }),
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
