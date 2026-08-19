import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { ButtonComponent } from '../button/button.component';
import { TypeofPipe } from '../../../pipes';
import { CardMedia, CircularButtonData } from '../widget.types';

/**
 * Tarjeta de proyecto. Sin medicion de DOM a proposito.
 *
 * Antes este componente tenia un `viewChild`, un `ResizeObserver` y dos signals para medir el
 * contenedor del medio y de ahi sacar el tamano del reproductor de YouTube y el recorte del
 * texto. La primera medida se tomaba en `ngAfterViewInit`, antes del layout, y valia 0; el
 * componente quedaba colgado de que el observer llegara despues a corregirla.
 *
 * Las dos cosas se resuelven mejor con CSS y sin medir: el recorte con `-webkit-line-clamp`, y el
 * tamano del reproductor forzando `100%` sobre la caja `.ratio` de Bootstrap desde la hoja global
 * (ver el bloque de `youtube-player` en `src/styles.scss`).
 */
@Component({
  selector: 'app-card',
  imports: [NgClass, NgStyle, TranslateModule, TypeofPipe, ButtonComponent, CircularButtonComponent, YouTubePlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent {

  readonly cardClass = input<string | undefined>('');
  readonly cardStyle = input<Record<string, string | number> | undefined>({});
  readonly title = input<string | undefined>('');
  readonly subtitle = input<string | undefined>('');
  readonly text = input<string | undefined>('');
  readonly media = input<CardMedia | undefined>();
  readonly buttons = input<readonly CircularButtonData[] | undefined>([]);

  readonly showMoreText = signal(false);

  toggleText(): void {
    this.showMoreText.update((v) => !v);
  }

}
