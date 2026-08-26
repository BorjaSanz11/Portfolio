import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { DOCUMENT } from '@angular/core';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { ButtonComponent } from '../../widgets/button/button.component';
import { AnalyticsService } from '../../../services';

export const MAP_LANGUAGES: { code: string; country: string; lang: string; }[] = [
  { code: 'en', country: 'gb', lang: 'english' },
  { code: 'es', country: 'es', lang: 'spanish' },
];

@Component({
  selector: 'app-language-selector',
  imports: [ButtonComponent, TranslateModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './language-selector.component.html'
})
export class LanguageSelectorComponent implements OnInit {
  private translateService = inject(TranslateService);


  languages: { code: string; country: string; lang: string; }[] = MAP_LANGUAGES;
  languageList: string[] = [];
  language = 'en';

  private readonly document = inject(DOCUMENT);
  private readonly analytics = inject(AnalyticsService);

  ngOnInit(): void {
    this.languageList = this.languages.map((item: { code: string; country: string; lang: string; }) => item.code);
    this.translateService.addLangs(this.languageList);
    this.translateService.setDefaultLang(this.language);
    if (localStorage.getItem('lang')) { this.language = localStorage.getItem('lang') ?? this.translateService.getDefaultLang(); }
    this.useLanguage(this.language);
  }

  getLanguage(code: string): { code?: string, country?: string, lang?: string } {
    return this.languages.find((item: { code: string; country: string; lang: string; }) => item.code === code) ?? {};
  }

  useLanguage(language: string): void {
    // Solo se registra el cambio DELIBERADO, no la restauracion del idioma guardado al arrancar:
    // si no, cada visita generaria un evento de idioma y el dato dejaria de significar "alguien
    // decidio cambiarlo".
    if (this.language !== language) {
      this.analytics.event('language_change', { to: language });
    }
    this.translateService.use(language);
    this.language = language;
    localStorage.setItem('lang', language);
    // index.html fija lang="en" en duro. Sin esto, un usuario que elige espanol ve toda la
    // pagina en espanol dentro de un documento declarado en ingles, y un lector de pantalla
    // la pronuncia con fonetica inglesa (WCAG 3.1.1).
    this.document.documentElement.lang = language;
  }

}
