import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from './components/widgets';
import { AnalyticsService, FontawesomeService } from './services';
import { TranslateModule } from '@ngx-translate/core';
import { AboutMeComponent, CarouselComponent, EducationComponent, ExperienceComponent, PresentationComponent, ProjectsComponent } from './sections';
import { EXPERTISE_TECH, FURTHER_KNOWLEDGE_TECH, techBadges } from './content';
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

  /**
   * Estadisticas de uso. Se arranca aqui y no en `main.ts` para que quede junto al resto de
   * servicios de arranque y sea evidente que existe.
   */
  private readonly analytics = inject(AnalyticsService);

  constructor() {
    this.analytics.start();
  }

  readonly hideLogoUsageInfo = signal(true);

  /**
   * Los dos carruseles salen del catalogo de tecnologias. Antes cada logo estaba escrito aqui
   * entero (ruta, etiqueta, atribucion y enlace de licencia) y ademas repetido en los arrays de
   * chips de `projects.component.ts`.
   *
   * Los textos de atribucion son cumplimiento de licencia de marca, no relleno: viven ahora en
   * `content/tech.catalog.ts` y siguen sin poder resumirse ni borrarse (ver CLAUDE.md).
   */
  readonly expertiseCarouselItems = techBadges(EXPERTISE_TECH);
  readonly furtherKnowledgeCarouselItems = techBadges(FURTHER_KNOWLEDGE_TECH);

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

}
