import { Directive, ElementRef, Input, OnInit, DestroyRef, inject } from '@angular/core';

/** Ease-out cuadratica: f(x) = x * (2 - x) */
const easeOutQuad = (x: number): number => x * (2 - x);

/**
 * Anima un contador de 0 hasta el valor dado.
 *
 * Sustituye a una implementacion con combineLatest + switchMap + interval sobre
 * animationFrameScheduler, cortada con takeUntil(DestroyService). Era mucha maquinaria RxJS
 * para animar un numero, y arrastraba DestroyService, un servicio con `providedIn: 'root'`
 * que ademas se declaraba en los `providers` de la directiva (contradictorio: quien lo
 * inyectara sin proveerlo obtenia el singleton de raiz, cuyo ngOnDestroy solo corre al
 * destruir la aplicacion entera).
 *
 * Lo importante de esta version son las dos garantias, que la anterior no daba:
 *
 * 1. Si requestAnimationFrame no llega a ejecutarse -- pestana en segundo plano, pagina no
 *    compuesta, ahorro de energia -- un temporizador de respaldo escribe igualmente el valor
 *    final. Antes, en ese escenario, la cifra se quedaba EN BLANCO.
 * 2. Con `prefers-reduced-motion` se pinta el valor final directamente, sin animar.
 */
@Directive({
  selector: '[appCountUp]',
  standalone: true,
})
export class CountUpDirective implements OnInit {

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  @Input('appCountUp') count = 0;
  @Input() duration = 2000;

  ngOnInit(): void {
    const element = this.elementRef.nativeElement;
    const target = this.count;
    const duration = this.duration;

    const pintar = (valor: number): void => { element.textContent = String(valor); };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pintar(target);
      return;
    }

    pintar(0);

    let frame = 0;
    let terminado = false;

    const step = (now: number): void => {
      const progress = Math.min((now - start) / duration, 1);
      pintar(Math.round(easeOutQuad(progress) * target));
      if (progress < 1) { frame = requestAnimationFrame(step); } else { terminado = true; }
    };

    const start = performance.now();
    frame = requestAnimationFrame(step);

    // Respaldo: si rAF nunca corre, la cifra no se queda en 0.
    const respaldo = setTimeout(() => { if (!terminado) { pintar(target); } }, duration + 500);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(frame);
      clearTimeout(respaldo);
    });
  }

}
