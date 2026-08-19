import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { HttpClient, provideHttpClient, withXhr } from '@angular/common/http';
import { TranslateLoader, TranslateModule, TranslateModuleConfig } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { BUILD_ID } from './build-id';

/**
 * Los JSON de i18n no llevan hash en el nombre, asi que se les pone un sello de build en la
 * query. Sin el, la unica defensa contra servir texto viejo es la cabecera Cache-Control, y esa
 * solo protege desde el despliegue en adelante: un navegador que ya tuviera el fichero con la
 * regla anterior podia seguir sirviendo una copia de hasta una semana. Paso en produccion.
 *
 * `BUILD_ID` lo genera `scripts/build-id.mjs` en el prebuild.
 */
export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, '/assets/i18n/', `.json?v=${BUILD_ID}`);
}

const translateModuleConfig: TranslateModuleConfig = {
  loader: { provide: TranslateLoader, useFactory: createTranslateLoader, deps: [HttpClient] },
  defaultLanguage: 'en', useDefaultLang: true,
};

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withXhr()),
    importProvidersFrom([TranslateModule.forRoot(translateModuleConfig)]),
  ],
};