import { Component, Renderer2 } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonComponent, CardComponent, LanguageSelectorComponent } from './components/widgets';
import { FontawesomeService } from './services';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CarouselComponent, CarouselItem, PresentationComponent } from './sections';
import { NgTemplateOutlet } from '@angular/common';

const directives: any = [NgTemplateOutlet];
const modules: any = [TranslateModule];
const widgets: any = [ButtonComponent, CardComponent, LanguageSelectorComponent];
const sections: any = [CarouselComponent, PresentationComponent];

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ...directives, ...modules, ...widgets, ...sections],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {

  showLogoUsageInfo: boolean = false;

  expertiseCarouselItems: Array<CarouselItem> = [
    {
      sourcePath: 'assets/images/carousel/Angular/angular_gradient_w60.png',
      label: 'Angular',
      attribution: 'Angular logo © Google LLC, used under CC BY 4.0.',
      licenseLink: 'https://creativecommons.org/licenses/by/4.0/',
    },
    {
      sourcePath: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png',
      label: 'TypeScript',
      attribution: 'TypeScript logo © Microsoft, used under the terms of the Microsoft Trademark Guidelines.',
      licenseLink: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks/usage/general.aspx',
    },
    {
      sourcePath: 'assets/images/carousel/Nodejs/nodejsStackedDark_w60.png',
      label: 'Node.js',
      attribution: 'Node.js logo © OpenJS Foundation, used under the OpenJS Foundation Trademark Policy.',
      licenseLink: 'https://nodejs.org/en/about/branding',
    },
    {
      sourcePath: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png',
      label: 'MongoDB',
      attribution: 'MongoDB logo © MongoDB, Inc., used with permission under their Trademark Usage Guidelines.',
      licenseLink: 'https://www.mongodb.com/legal/trademark-usage-guidelines',
    },
  ];

  furtherKnowledgeCarouselItems: Array<CarouselItem> = [
    {
      sourcePath: 'assets/images/carousel/Kubernetes/kubernetes_w60.png',
      label: 'Kubernetes',
      attribution: 'Kubernetes logo © The Linux Foundation, used under the terms of the CNCF Trademark Usage Guidelines.',
      licenseLink: 'https://www.linuxfoundation.org/legal/trademark-usage',
    },
    {
      sourcePath: 'assets/images/carousel/Jenkins/Jenkins_w60.png',
      label: 'Jenkins',
      attribution: 'Jenkins logo © Jenkins project, used under CC BY-SA 3.0.',
      licenseLink: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    {
      sourcePath: 'assets/images/carousel/Git/Git_w60.png',
      label: 'GIT',
      attribution: 'Git logo © Git project, used under CC BY 3.0.',
      licenseLink: 'https://creativecommons.org/licenses/by/3.0/',
    },
  ];

  constructor(
    public translateService: TranslateService,
    private fontawesomeService: FontawesomeService,
  ) { }

}
