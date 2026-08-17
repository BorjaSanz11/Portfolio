import { ApplicationConfig, importProvidersFrom, provideZoneChangeDetection } from '@angular/core';
import { HttpClient, provideHttpClient, withXhr } from '@angular/common/http';
import { TranslateLoader, TranslateModule, TranslateModuleConfig } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';

export function createTranslateLoader(http: HttpClient) { return new TranslateHttpLoader(http, '/assets/i18n/', '.json'); }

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