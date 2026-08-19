import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from './components/widgets';
import { FontawesomeService } from './services';
import { TranslateModule } from '@ngx-translate/core';
import { AboutMeComponent, CarouselComponent, CarouselItem, EducationComponent, ExperienceComponent, PresentationComponent, ProjectsComponent } from './sections';
import { NgTemplateOutlet } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { FooterComponent, NavbarComponent } from './components/core';

@Component({
  selector: 'app-root',
  imports: [NgTemplateOutlet, TranslateModule, FontAwesomeModule, ButtonComponent, NavbarComponent, FooterComponent, PresentationComponent, CarouselComponent, ExperienceComponent, EducationComponent, ProjectsComponent, AboutMeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html'
})
export class AppComponent {

  /**
   * Inyectarlo es lo que instancia el servicio y registra los iconos en FaIconLibrary.
   * Si se "limpia" esta linea, desaparecen todos los iconos de la web.
   */
  private readonly fontawesomeService = inject(FontawesomeService);

  readonly hideLogoUsageInfo = signal(true);

  /*
   * Aqui habia un @ViewChild('navbar') que medía la altura del navbar en ngAfterViewInit
   * para aplicarla como padding-top. Nunca funciono, y por dos motivos encadenados:
   *
   * 1. La referencia estaba sobre <app-navbar>, que es un COMPONENTE, asi que la query
   *    devolvia la instancia del componente y no un ElementRef: `nativeElement` era
   *    undefined, el `if` no entraba nunca y el valor se quedaba en el 30 inicial.
   * 2. Al arreglar eso con `{ read: ElementRef }` la medida pasa a ser 0, porque el <nav>
   *    real es `fixed-top` y esta FUERA DE FLUJO: el host de <app-navbar> no ocupa alto.
   *
   * Se elimina la medicion entera. El espacio lo reserva CSS con --navbar-height, que ademas
   * es lo unico que funciona con OnPush sin ceremonia.
   */

  readonly expertiseCarouselItems: CarouselItem[] = [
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
    {
      sourcePath: 'assets/images/carousel/Bootstrap/bootstrap-logo_w60.png',
      label: 'Bootstrap',
      attribution: 'Bootstrap logo © Bootstrap, licensed under MIT License.',
      licenseLink: 'https://getbootstrap.com/docs/5.3/about/license/'
    },
  ];

  readonly furtherKnowledgeCarouselItems: CarouselItem[] = [
    {
      sourcePath: 'assets/images/carousel/Kubernetes/kubernetes_w60.png',
      label: 'Kubernetes',
      attribution: 'Kubernetes logo © The Linux Foundation, used under the terms of the CNCF Trademark Usage Guidelines.',
      licenseLink: 'https://www.linuxfoundation.org/legal/trademark-usage',
    },
    {
      sourcePath: 'assets/images/carousel/Rancher/Rancher-big.png',
      label: 'Rancher',
      attribution: 'Rancher logo © Rancher by SUSE, used under Rancher Brand Guidelines.',
      licenseLink: 'https://www.rancher.com/brand-guidelines'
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
    {
      sourcePath: 'assets/images/carousel/Jira/mark-gradient-blue-jira.png',
      label: 'Jira',
      attribution: 'Jira logo © Atlassian, used with permission under their Trademark Guidelines.',
      licenseLink: 'https://www.atlassian.com/legal/trademark'
    },
    {
      sourcePath: 'assets/images/carousel/NET/MS_NET.jpg',
      label: '.NET',
      attribution: '.NET logo © Microsoft Corporation, used under Microsoft Trademark & Brand Guidelines.',
      licenseLink: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks'
    },
    {
      sourcePath: 'assets/images/carousel/DevOps/DevOps.png',
      label: 'Azure DevOps',
      attribution: 'Azure DevOps logo © Microsoft Corporation, used under Microsoft Trademark & Brand Guidelines.',
      licenseLink: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks'
    }
  ];

}
