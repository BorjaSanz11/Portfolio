import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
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

  private readonly cardText = viewChild<ElementRef<HTMLElement>>('cardText');

  /**
   * Si el texto recortado no cabe entero. Solo entonces tiene sentido ensenar "Mostrar mas".
   *
   * Es la unica medida de DOM que queda en la tarjeta, y es inevitable: cuantas lineas ocupa un
   * texto depende del ancho, de la tipografia y del idioma, y eso no se sabe sin preguntarselo
   * al navegador.
   *
   * Hay dos momentos en los que hay que medir, y olvidarse de cualquiera de ellos da un
   * resultado falso:
   *
   * 1. `document.fonts.ready`. La web carga Lora con `display=swap`, asi que la primera
   *    composicion usa la serif de respaldo. Midiendo solo entonces, tres tarjetas que SI se
   *    recortan daban "no sobra nada" y se quedaban sin boton.
   * 2. Cambios de ancho. Un ResizeObserver basta, y hay que observar la COLUMNA, no el parrafo:
   *    el recorte fija la altura del texto, asi que su caja no cambia de tamano cuando aparece
   *    el desbordamiento y el observer sobre el no se dispararia nunca.
   *
   * Empieza en `false` para no ensenar un boton que luego haya que quitar.
   */
  readonly hasOverflow = signal(false);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const el = this.cardText()?.nativeElement;
      const columna = el?.parentElement;
      if (!el || !columna) { return; }

      const medir = (): void => {
        // Solo es concluyente con el recorte puesto: desplegado, scrollHeight === clientHeight
        // siempre, y la medida diria que no sobra nada.
        if (this.showMoreText()) { return; }
        this.hasOverflow.set(el.scrollHeight > el.clientHeight + 1);
      };

      const observer = new ResizeObserver(medir);
      observer.observe(columna);
      this.destroyRef.onDestroy(() => observer.disconnect());

      medir();
      document.fonts?.ready.then(medir);
    });
  }

  toggleText(): void {
    this.showMoreText.update((v) => !v);
  }

}
