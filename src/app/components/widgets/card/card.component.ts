import { AfterViewInit, ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, Input, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { TypeofPipe } from '../../../pipes';

const directives: any = [NgClass, NgStyle, NgTemplateOutlet];
const widgets: any = [ButtonComponent, CircularButtonComponent];
const modules: any = [TranslateModule, YouTubePlayer];
const pipes: any = [TypeofPipe];

export interface CardMediaItem {
  path?: string; type: 'image' | 'video'; classList?: string; altText?: string;
}

/** Fallback de lineas cuando no se puede medir el line-height. */
const DEFAULT_LINE_CLAMP = 3;

@Component({
  selector: 'app-card',
  imports: [NgClass, NgStyle, NgTemplateOutlet, TranslateModule, TypeofPipe, ButtonComponent, CircularButtonComponent, YouTubePlayer],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent implements AfterViewInit {

  @ViewChild('mediaContainer') mediaContainer!: ElementRef<HTMLElement>;
  @ViewChild('textContainer') textContainer!: ElementRef<HTMLElement>;

  @Input() cardClass?: string = '';
  @Input() cardStyle?: Record<string, string | number> = {};
  @Input() title?: string = '';
  @Input() subtitle?: string = '';
  @Input() text?: string = '';
  @Input() media?: CardMediaItem;
  @Input() buttons?: Array<Partial<ButtonComponent | CircularButtonComponent>> = [];

  mediaContainerSize: { width: number; height: number } = { width: 0, height: 0 };
  lineNumber: number = DEFAULT_LINE_CLAMP;
  showMoreText: boolean = false;

  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    const media = this.mediaContainer?.nativeElement;
    if (!media) { return; }

    // ResizeObserver sobre el contenedor concreto, en vez de un listener de resize en window
    // que ademas nunca se eliminaba: se registraba `this.onResize.bind(this)` y se intentaba
    // quitar `this.onResize`, que es otra funcion.
    const observer = new ResizeObserver(() => this.measure());
    observer.observe(media);
    this.destroyRef.onDestroy(() => observer.disconnect());

    this.measure();
  }

  private measure(): void {
    const media = this.mediaContainer?.nativeElement;
    if (!media) { return; }
    this.mediaContainerSize = { width: media.offsetWidth, height: media.offsetHeight };
    this.setLineNumber();
    this.cdr.detectChanges();
  }

  private setLineNumber(): void {
    // Se medía el line-height del contenedor del medio, que es un flex SIN texto, pero el
    // recorte se aplica al parrafo de la tarjeta, que es otra caja. Y el `?? 0` anterior era
    // codigo muerto: `??` no captura NaN, asi que un line-height "normal" daba
    // Math.floor(NaN) y el recorte dejaba de funcionar en silencio.
    const target = this.textContainer?.nativeElement ?? this.mediaContainer?.nativeElement;
    if (!target) { return; }

    const lineHeight = Number.parseFloat(window.getComputedStyle(target).lineHeight);
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) {
      this.lineNumber = DEFAULT_LINE_CLAMP;
      return;
    }
    this.lineNumber = Math.max(1, Math.floor((this.mediaContainerSize.height - 32) / lineHeight));
  }

}
