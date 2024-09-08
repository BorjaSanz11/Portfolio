import { Component, Renderer2 } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonComponent, CardComponent, LanguageSelectorComponent } from './components/widgets';
import { FontawesomeService } from './services';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CarouselComponent, CarouselItem, PresentationComponent } from './sections';

const modules: any = [TranslateModule];
const widgets: any = [ButtonComponent, CardComponent, LanguageSelectorComponent];
const sections: any = [CarouselComponent, PresentationComponent];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ...modules, ...widgets, ...sections],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  carouselItems: Array<CarouselItem> = [
    {
      sourcePath: 'assets/images/carousel/Angular/angular_gradient.png',
      label: 'Angular',
      attribution: 'Angular logo © Google LLC, used under CC BY 4.0.',
      licenseLink: 'https://creativecommons.org/licenses/by/4.0/',
    },
    {
      sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png',
      label: 'TypeScript',
    },
    /* { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'Node.js' },
    { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'Express.js' },
    { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'MongoDB' },
    { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'GIT' },
    { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'Jenkins' },
    { sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128.png', label: 'Kubernetes' }, */
  ];

  constructor(
    public translateService: TranslateService,
    private fontawesomeService: FontawesomeService,
  ) { }

}
