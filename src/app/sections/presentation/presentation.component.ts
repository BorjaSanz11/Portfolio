import { NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, ChangeDetectionStrategy, Component, DestroyRef, ElementRef, inject, Renderer2, signal, viewChild } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { CountUpDirective } from '../../directives';
import { ButtonComponent, CircularButtonComponent, CircularButtonData } from '../../components/widgets';

/** Ancho a partir del cual se muestran los bocadillos. Coincide con el `md` de Bootstrap. */
const BUBBLES_MIN_WIDTH = 768;

/** Inicio en Fundacion Valenciaport. De aqui se calculan los anos de experiencia. */
const CAREER_START = new Date(2021, 10); // noviembre de 2021

function yearsOfExperience(): number {
  const ahora = new Date();
  const meses = (ahora.getFullYear() - CAREER_START.getFullYear()) * 12 + (ahora.getMonth() - CAREER_START.getMonth());
  return Math.floor(meses / 12);
}

/**
 * Cifras de cabecera. Las cuatro son verificables:
 *
 * - Los anos se CALCULAN. Antes era un 4 a fuego que ya estaba desfasado y se desactualizaba
 *   solo cada mes.
 * - 7 tecnologias son las que se dominan de verdad (Angular, TypeScript, Node.js, MongoDB,
 *   JavaScript, HTML, CSS), no las 12 que muestra el carrusel: ese incluye herramientas que
 *   se han usado, que no es lo mismo que dominar.
 * - 5 aplicaciones, no 6: el propio texto de experiencia de la web decia 5 y se contradecia
 *   con esta cifra.
 * - Las menciones de TFM sustituyen a un "100% clientes satisfechos" que no era verificable.
 */
const dataFigures: { highlight?: number; unit?: string; description?: string; }[] = [
  { highlight: yearsOfExperience(), description: 'presentation.yearsOfExperience' },
  { highlight: 7, description: 'presentation.technologiesMastered' },
  { highlight: 5, description: 'presentation.applicationsDeveloped' },
  { highlight: 2, description: 'presentation.awards' },
];

const socials: CircularButtonData[] = [
  { tooltip: 'LinkedIn', icon: 'fab fa-linkedin fa-2x', classList: 'bg-surface text-primary-emphasis', link: 'https://www.linkedin.com/in/borjasanzgresa/' },
  { tooltip: 'GitHub', icon: 'fab fa-github fa-2x', classList: 'bg-surface text-body-emphasis', link: 'https://github.com/BorjaSanz11' },
];

@Component({
  selector: 'app-presentation',
  imports: [TranslateModule, NgTemplateOutlet, CountUpDirective, ButtonComponent, CircularButtonComponent],
  templateUrl: './presentation.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './presentation.component.scss'
})
export class PresentationComponent implements AfterViewInit {

  readonly bgImage = viewChild.required<ElementRef<HTMLImageElement>>('bgImage');
  readonly speechBubble_1 = viewChild.required<ElementRef<HTMLDivElement>>('speechBubble_1');
  readonly speechBubble_2 = viewChild.required<ElementRef<HTMLDivElement>>('speechBubble_2');
  readonly speechBubble_3 = viewChild.required<ElementRef<HTMLDivElement>>('speechBubble_3');

  private readonly renderer = inject(Renderer2);
  private readonly destroyRef = inject(DestroyRef);

  /**
   * Signal, no campo normal, a proposito: la plantilla lo lee en un `@if` y antes se mutaba
   * dentro de `ngZone.runOutsideAngular()`, asi que la deteccion de cambios no corria nunca.
   * Eso dejaba los bocadillos en el DOM por debajo de 768px (320px de scroll horizontal) y
   * hacia que no aparecieran nunca al ensanchar.
   */
  readonly screenWidth = signal(window.innerWidth);

  dataFigures: { highlight?: number; unit?: string; description?: string; }[] = dataFigures;
  socials: CircularButtonData[] = socials;

  ngAfterViewInit(): void {
    const image = this.bgImage().nativeElement;

    const sync = (): void => {
      this.screenWidth.set(window.innerWidth);
      // El `@if` de la plantilla crea o destruye los bocadillos, asi que la posicion solo se
      // puede calcular despues de que Angular haya renderizado el cambio.
      setTimeout(() => this.updateSpeechBubblePositions(), 0);
    };

    // Listener sobre window, no ResizeObserver sobre document.documentElement: cuando el
    // contenido desborda, la caja de <html> la determina ese contenido, asi que al estrechar
    // el viewport el observer no se dispara y se realimenta el propio desbordamiento.
    // El bug original no era usar addEventListener, era registrar `this.onResize.bind(this)`
    // y luego intentar quitar `this.onResize`, que es otra funcion: el listener no se
    // eliminaba nunca. Con una referencia estable y DestroyRef eso queda resuelto.
    window.addEventListener('resize', sync);
    this.destroyRef.onDestroy(() => window.removeEventListener('resize', sync));

    if (image.complete) {
      sync();
    } else {
      image.addEventListener('load', sync, { once: true });
    }
  }

  updateSpeechBubblePositions(): void {
    if (this.screenWidth() < BUBBLES_MIN_WIDTH) { return; }

    const image = this.bgImage()?.nativeElement;
    const bubbles = [
      this.speechBubble_1()?.nativeElement,
      this.speechBubble_2()?.nativeElement,
      this.speechBubble_3()?.nativeElement,
    ];
    if (!image || bubbles.some((bubble) => !bubble)) { return; }

    // getBoundingClientRect() da coordenadas de viewport, pero los bocadillos son
    // position:absolute dentro de un contenedor position:relative, asi que hay que
    // convertirlas restando el rect del contenedor. Sin esto quedaban desplazados el
    // offset del padre, y al redimensionar con scroll se desplazaban ademas el scrollY
    // del momento y desaparecian del documento.
    const parent = image.offsetParent as HTMLElement | null;
    if (!parent) { return; }

    const imageRect: DOMRect = image.getBoundingClientRect();
    const parentRect: DOMRect = parent.getBoundingClientRect();

    const top: number = imageRect.top - parentRect.top;
    const left: number = imageRect.left - parentRect.left;
    const right: number = imageRect.right - parentRect.left;
    const third: number = imageRect.height / 3;

    const positions = [
      { top: top + third * 0.8 - bubbles[0]!.offsetHeight / 2, left: left - bubbles[0]!.offsetWidth / 2 },
      { top: top + third * 1.5 - bubbles[1]!.offsetHeight / 2, left: right - bubbles[1]!.offsetWidth / 2.25 },
      { top: top + third * 1.8 - bubbles[2]!.offsetHeight / 2, left: left - bubbles[2]!.offsetWidth / 2.5 },
    ];

    positions.forEach((position, index) => {
      this.renderer.setStyle(bubbles[index]!, 'top', `${position.top}px`);
      this.renderer.setStyle(bubbles[index]!, 'left', `${position.left}px`);
    });
  }

  downloadCV(): void {
    const assetPath = `assets/files/CV_Portfolio_${localStorage.getItem('lang')?.toUpperCase() ?? 'EN'}.pdf`;
    window.open(assetPath, '_blank');
  }
}
