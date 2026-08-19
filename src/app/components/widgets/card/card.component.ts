import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { ButtonComponent } from '../button/button.component';
import { Project, techBadges } from '../../../content';

/**
 * Tarjeta de proyecto.
 *
 * Recibe el proyecto entero en vez de siete inputs sueltos. Antes `ProjectsComponent` tenia que
 * desmontar cada objeto en la plantilla y mantener en paralelo los arrays de tecnologias con el
 * tooltip, la ruta y el enlace de cada chip copiados a mano.
 *
 * Sin medicion de DOM a proposito: el recorte del texto es `-webkit-line-clamp` y el tamano del
 * reproductor lo decide la caja `.ratio` de Bootstrap (ver el bloque de `youtube-player` en
 * `src/styles.scss`).
 */
@Component({
  selector: 'app-card',
  imports: [TranslateModule, ButtonComponent, CircularButtonComponent, YouTubePlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {

  readonly project = input.required<Project>();

  /** Fichas completas de las tecnologias, resueltas desde el catalogo a partir de sus ids. */
  readonly badges = computed(() => techBadges(this.project().tech));

  readonly showMoreText = signal(false);

  toggleText(): void {
    this.showMoreText.update((v) => !v);
  }

}
