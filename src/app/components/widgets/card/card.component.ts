import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, input, signal, viewChild } from '@angular/core';
import { NgClass, NgStyle } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { ButtonComponent } from '../button/button.component';
import { TypeofPipe } from '../../../pipes';
import { CardMedia, CircularButtonData } from '../widget.types';

/** Fallback de lineas cuando no se puede medir el line-height. */
const DEFAULT_LINE_CLAMP = 3;

@Component({
  selector: 'app-card',
  imports: [NgClass, NgStyle, TranslateModule, TypeofPipe, ButtonComponent, CircularButtonComponent, YouTubePlayer],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent implements AfterViewInit {

  readonly mediaContainer = viewChild<ElementRef<HTMLElement>>('mediaContainer');
  readonly textContainer = viewChild<ElementRef<HTMLElement>>('textContainer');

  readonly cardClass = input<string | undefined>('');
  readonly cardStyle = input<Record<string, string | number> | undefined>({});
  readonly title = input<string | undefined>('');
  readonly subtitle = input<string | undefined>('');
  readonly text = input<string | undefined>('');
  readonly media = input<CardMedia | undefined>();
  readonly buttons = input<readonly CircularButtonData[] | undefined>([]);

  /**
   * Signals y no campos normales: los escribe un ResizeObserver, que corre fuera del flujo
   * de Angular. Con OnPush y campos normales la plantilla no se reevaluaria, que es justo lo
   * que obligaba al `cdr.detectChanges()` manual que habia aqui.
   */
  readonly mediaContainerSize = signal<{ width: number; height: number }>({ width: 0, height: 0 });
  readonly lineNumber = signal(DEFAULT_LINE_CLAMP);
  readonly showMoreText = signal(false);

  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    const media = this.mediaContainer()?.nativeElement;
    if (!media) { return; }

    // ResizeObserver sobre el contenedor concreto, en vez de un listener de resize en window
    // que ademas nunca se eliminaba: se registraba `this.onResize.bind(this)` y se intentaba
    // quitar `this.onResize`, que es otra funcion distinta.
    const observer = new ResizeObserver(() => this.measure());
    observer.observe(media);
    this.destroyRef.onDestroy(() => observer.disconnect());

    this.measure();
  }

  toggleText(): void {
    this.showMoreText.update((v) => !v);
  }

  private measure(): void {
    const media = this.mediaContainer()?.nativeElement;
    if (!media) { return; }
    this.mediaContainerSize.set({ width: media.offsetWidth, height: media.offsetHeight });
    this.setLineNumber();
  }

  private setLineNumber(): void {
    // Se medía el line-height del contenedor del medio, que es un flex SIN texto, mientras
    // que el recorte se aplica al parrafo, que es otra caja. Y el `?? 0` anterior era codigo
    // muerto: `??` no captura NaN, asi que un line-height "normal" daba Math.floor(NaN) y el
    // recorte dejaba de funcionar en silencio.
    const target = this.textContainer()?.nativeElement ?? this.mediaContainer()?.nativeElement;
    if (!target) { return; }

    const lineHeight = Number.parseFloat(window.getComputedStyle(target).lineHeight);
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) {
      this.lineNumber.set(DEFAULT_LINE_CLAMP);
      return;
    }
    this.lineNumber.set(Math.max(1, Math.floor((this.mediaContainerSize().height - 32) / lineHeight)));
  }

}
