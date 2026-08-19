import { Directive, ElementRef, OnInit, DestroyRef, inject, input } from '@angular/core';

/** Ease-out cuadratica: f(x) = x * (2 - x) */
const easeOutQuad = (x: number): number => x * (2 - x);

/**
 * Anima un contador de 0 hasta el valor dado.
 *
 * Sustituye a una implementacion con combineLatest + switchMap + interval sobre
 * animationFrameScheduler, cortada con takeUntil(DestroyService). Era mucha maquinaria RxJS
 * para animar un numero, y arrastraba DestroyService, un servicio con `providedIn: 'root'`
 * que ademas se declaraba en los `providers` de la directiva.
 *
 * Tres cosas que importan y que se aprendieron midiendo:
 *
 * 1. Solo se escribe en el DOM cuando CAMBIA el numero redondeado. Contando hasta 4 son 5
 *    escrituras en vez de una por frame, y cada escritura fuerza layout porque el ancho del
 *    texto cambia dentro de un flex. La version original lo hacia con distinctUntilChanged;
 *    al reescribirla lo perdi y costo ~1,4 s de TBT en Lighthouse.
 * 2. Si requestAnimationFrame no llega a ejecutarse (pestana en segundo plano, pagina no
 *    compuesta, ahorro de energia), un temporizador de respaldo escribe el valor final. Sin
 *    el, la cifra se quedaria en blanco.
 * 3. Con `prefers-reduced-motion` se pinta el valor final directamente, sin animar.
 */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit {

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  readonly count = input(0, { alias: "appCountUp" });
  readonly duration = input(1200);

  ngOnInit(): void {
    const element = this.elementRef.nativeElement;
    const target = this.count();
    const duration = this.duration();
    const pintar = (valor: number): void => { element.textContent = String(valor); };

    if (duration <= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pintar(target);
      return;
    }

    pintar(0);

    let frame = 0;
    let terminado = false;
    let ultimo = 0;
    const start = performance.now();

    const step = (now: number): void => {
      const progress = Math.min((now - start) / duration, 1);
      const valor = Math.round(easeOutQuad(progress) * target);
      if (valor !== ultimo) { ultimo = valor; pintar(valor); }
      if (progress < 1) { frame = requestAnimationFrame(step); } else { terminado = true; }
    };

    frame = requestAnimationFrame(step);
    const respaldo = setTimeout(() => { if (!terminado) { pintar(target); } }, duration + 500);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      clearTimeout(respaldo);
    });
  }

}
