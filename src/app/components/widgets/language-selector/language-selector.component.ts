import { Component } from '@angular/core';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { ButtonComponent } from '../button/button.component';

export const MAP_LANGUAGES: { code: string; country: string; lang: string; }[] = [
  { code: 'en', country: 'gb', lang: 'english' },
  { code: 'es', country: 'es', lang: 'spanish' },
];

const widgets: any = [ButtonComponent];
const pipes: any = [TranslateModule];

@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [...widgets, ...pipes],
  templateUrl: './language-selector.component.html',
  styleUrl: './language-selector.component.scss'
})
export class LanguageSelectorComponent {

  languages: { code: string; country: string; lang: string; }[] = MAP_LANGUAGES;
  languageList: string[] = [];
  language: string = 'en';

  constructor(private translateService: TranslateService) {
    this.translateService.addLangs(this.languageList);
    if (localStorage.getItem('lang')) { this.language = localStorage.getItem('lang') ?? this.translateService.getDefaultLang(); }
    translateService.setDefaultLang(this.language);
    this.translateService.use(this.language);
    localStorage.setItem('lang', this.language);
  }

  ngOnInit() { this.languageList = this.languages.map((item: { code: string; country: string; lang: string; }) => item.code); }

  getLanguage(code: string): { code?: string, country?: string, lang?: string } {
    return this.languages.find((item: { code: string; country: string; lang: string; }) => item.code === code) ?? {};
  }

  useLanguage(language: string) {
    this.translateService.use(language);
    this.language = language;
    localStorage.setItem('lang', language);
  }

}
