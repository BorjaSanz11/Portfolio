import { Injectable, signal, inject, DOCUMENT } from '@angular/core';
import { AnalyticsService } from './analytics.service';

export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';

/**
 * Tema claro/oscuro sobre el atributo `data-bs-theme` de Bootstrap 5.3, para que sus
 * componentes y los tokens de marca cambien a la vez.
 *
 * Tres estados a proposito, no dos: 'system' es el valor por defecto y sigue a
 * `prefers-color-scheme`, de modo que quien no toque nada ve lo que su sistema pide.
 * Solo se persiste una eleccion explicita.
 *
 * Se aplica de forma imperativa y NO con effect(). Un effect que escribe una signal provoca
 * ciclos extra de deteccion de cambios, y con los 13 componentes todavia en Eager (ver
 * docs/plan-de-modernizacion.md, etapa 4) eso se paga en tiempo de bloqueo del hilo principal.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {

  private readonly document = inject(DOCUMENT);
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');

  private preference: ThemePreference = this.leerPreferencia();

  private readonly analytics = inject(AnalyticsService);

  /** Lo que se esta pintando de verdad, ya resuelto. Lo lee la plantilla del conmutador. */
  readonly resolved = signal<'light' | 'dark'>('light');

  constructor() {
    this.aplicar();
    this.media.addEventListener('change', () => {
      if (this.preference === 'system') { this.aplicar(); }
    });
  }

  toggle(): void {
    // Alterna respecto a lo que se ve, que es lo que el usuario espera al pulsar.
    this.preference = this.resolved() === 'dark' ? 'light' : 'dark';
    // Solo el cambio manual. La resolucion inicial (incluida la que viene de `prefers-color-scheme`)
    // no es una decision del usuario y contarla falsearia el dato.
    this.analytics.event('theme_change', { to: this.preference });
    localStorage.setItem(STORAGE_KEY, this.preference);
    this.aplicar();
  }

  private aplicar(): void {
    const tema = this.preference === 'system'
      ? (this.media.matches ? 'dark' : 'light')
      : this.preference;
    this.document.documentElement.setAttribute('data-bs-theme', tema);
    this.resolved.set(tema);
  }

  private leerPreferencia(): ThemePreference {
    const guardado = localStorage.getItem(STORAGE_KEY);
    return guardado === 'light' || guardado === 'dark' ? guardado : 'system';
  }

}
