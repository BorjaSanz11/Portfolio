import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CountUpDirective } from '../../directives';
import { ButtonComponent, CircularButtonComponent } from '../../components/widgets';
import { resolveMetrics, SOCIALS } from '../../content';
import { CvService } from '../../services';

/**
 * Cabecera. Sin una sola medida de DOM.
 *
 * Aqui vivia `updateSpeechBubblePositions()`, que colocaba los tres bocadillos midiendo la foto
 * en `ngAfterViewInit` y en cada `resize`. Nunca funciono bien, y la razon es de fondo: la
 * posicion horizontal salia de restar el ancho del PROPIO bocadillo dividido por 2, 2.25 o 2.5,
 * tres constantes ajustadas a ojo. Ese ancho depende de `max-width: 25vw` y del largo del texto
 * traducido, asi que cambiaba con el viewport y con el idioma. Solo era correcto en la
 * combinacion exacta en la que se afinaron los numeros.
 *
 * Ahora lo resuelve una rejilla CSS (ver `hero-bubbles` en el SCSS del componente), que ademas
 * garantiza por construccion que los bocadillos caigan fuera de la foto en vez de encima.
 *
 * Con ello se van tambien un `viewChild` por bocadillo, `Renderer2`, la signal `screenWidth`, el
 * listener de `resize` y el `setTimeout(0)` que hacia falta para esperar al render del `@if`.
 */
@Component({
  selector: 'app-presentation',
  imports: [TranslateModule, NgTemplateOutlet, CountUpDirective, ButtonComponent, CircularButtonComponent],
  templateUrl: './presentation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './presentation.component.scss'
})
export class PresentationComponent {

  /**
   * Cifras de cabecera. Las cuatro son verificables y viven en `content/site.data.ts`.
   * La de anos se CALCULA desde la fecha de inicio de `content/experience.data.ts`: antes era
   * un numero a fuego que se desactualizaba solo cada mes.
   */
  readonly figures = resolveMetrics();
  readonly socials = SOCIALS;

  private readonly cv = inject(CvService);

  downloadCV(): void {
    this.cv.download();
  }

}
