import { Injectable, signal, effect, inject, DOCUMENT } from '@angular/core';

export type ThemePreference = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'theme';

/**
 * Tema claro/oscuro sobre el atributo `data-bs-theme` de Bootstrap 5.3, para que sus
 * componentes y los tokens de marca cambien a la vez.
 *
 * Tres estados a proposito, no dos: 'system' es el valor por defecto y sigue a
 * `prefers-color-scheme`, de modo que quien no toque nada ve lo que su sistema pide.
 * Solo se persiste una eleccion explicita.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {

  private readonly document = inject(DOCUMENT);
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');

  /** Lo que el usuario ha elegido: claro, oscuro o seguir al sistema. */
  readonly preference = signal<ThemePreference>(this.leerPreferencia());
  /** Lo que se esta pintando de verdad, ya resuelto. */
  readonly resolved = signal<'light' | 'dark'>('light');

  constructor() {
    this.media.addEventListener('change', () => {
      if (this.preference() === 'system') { this.aplicar(); }
    });
    effect(() => { this.preference(); this.aplicar(); });
  }

  toggle(): void {
    // Alterna respecto a lo que se ve, que es lo que el usuario espera al pulsar.
    const siguiente: ThemePreference = this.resolved() === 'dark' ? 'light' : 'dark';
    this.preference.set(siguiente);
    localStorage.setItem(STORAGE_KEY, siguiente);
  }

  private aplicar(): void {
    const pref = this.preference();
    const tema = pref === 'system' ? (this.media.matches ? 'dark' : 'light') : pref;
    this.document.documentElement.setAttribute('data-bs-theme', tema);
    this.resolved.set(tema);
  }

  private leerPreferencia(): ThemePreference {
    const guardado = localStorage.getItem(STORAGE_KEY);
    return guardado === 'light' || guardado === 'dark' ? guardado : 'system';
  }

}
