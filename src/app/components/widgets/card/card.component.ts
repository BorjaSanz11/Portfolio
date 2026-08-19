import { afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { ButtonComponent } from '../button/button.component';
import { Project, techBadges } from '../../../content';
import { ParagraphsPipe } from '../../../pipes';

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
  imports: [TranslateModule, ButtonComponent, CircularButtonComponent, YouTubePlayer, ParagraphsPipe],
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
   * Lo dificil no es medir, es saber CUANDO. Hay tres cosas que cambian el resultado y llegan
   * cada una por su lado; olvidar cualquiera da un resultado falso, y las tres me fallaron en
   * este orden:
   *
   * 1. **El texto.** Los JSON de i18n se piden por HTTP, asi que en la primera composicion los
   *    parrafos aun estan vacios y no desborda nada. Con solo esta medida, en ingles las seis
   *    tarjetas se quedaban sin boton aunque tres se recortaban 24-48 px. En espanol colaba de
   *    milagro porque el JSON ya estaba en cache.
   * 2. **La tipografia.** Lora carga con `display=swap`, asi que la primera composicion usa la
   *    serif de respaldo y el texto ocupa otra cosa.
   * 3. **El ancho.** Y el ResizeObserver tiene que ir sobre la COLUMNA, no sobre el parrafo: el
   *    recorte fija la altura del parrafo, asi que su caja no cambia de tamano al aparecer el
   *    desbordamiento y un observer sobre el no se disparara nunca.
   *
   * El MutationObserver cubre el punto 1 y, de paso, el cambio de idioma en caliente.
   */
  readonly hasOverflow = signal(false);

  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => {
      const el = this.cardText()?.nativeElement;
      const columna = el?.parentElement;
      if (!el || !columna) { return; }

      // La tipografia no es un disparador, es una CONDICION. Lora carga con `display=swap`, asi
      // que hasta que no esta lista cualquier medida se toma con la serif de respaldo y no vale.
      // Tratarla como disparador dejaba valores fantasma: la medida corria al llegar las
      // traducciones, con la fuente equivocada, daba "sobra texto", y despues ya no volvia a
      // correr nada que lo corrigiera. Resultado: boton en las seis tarjetas y solo tres
      // recortadas.
      let tipografiaLista = document.fonts?.status === 'loaded';

      const medir = (): void => {
        if (!tipografiaLista) { return; }
        // Solo es concluyente con el recorte puesto: desplegado, scrollHeight === clientHeight
        // siempre, y la medida diria que no sobra nada.
        if (this.showMoreText()) { return; }
        this.hasOverflow.set(el.scrollHeight > el.clientHeight + 1);
      };

      // Cambios de ancho. Va sobre la COLUMNA, no sobre el parrafo: el recorte le fija la altura
      // al parrafo, asi que su caja no cambia de tamano al aparecer el desbordamiento.
      const ancho = new ResizeObserver(medir);
      ancho.observe(columna);

      // Llegada de las traducciones (se piden por HTTP) y cambio de idioma en caliente. Solo lee,
      // y lo unico que escribe (el boton del pie) esta fuera del nodo observado.
      const contenido = new MutationObserver(medir);
      contenido.observe(el, { childList: true, characterData: true, subtree: true });

      this.destroyRef.onDestroy(() => { ancho.disconnect(); contenido.disconnect(); });

      document.fonts?.ready.then(() => { tipografiaLista = true; medir(); });
      medir();
    });
  }

  toggleText(): void {
    this.showMoreText.update((v) => !v);
  }

}
