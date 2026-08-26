import { Injectable } from '@angular/core';

/**
 * Descarga del CV en el idioma activo.
 *
 * El metodo estaba duplicado, identico, en `presentation.component.ts` y en
 * `footer.component.ts`. Los nombres de los PDF estan acoplados a este codigo: renombrar
 * `public/assets/files/CV_Portfolio_{EN,ES}.pdf` rompe la descarga (ver CLAUDE.md).
 */
@Injectable({ providedIn: 'root' })
export class CvService {

  /** Idioma por defecto cuando `localStorage` no tiene ninguno guardado. */
  private static readonly DEFAULT_LANG = 'EN';

  download(): void {
    const lang = localStorage.getItem('lang')?.toUpperCase() || CvService.DEFAULT_LANG;
    window.open(`assets/files/CV_Portfolio_${lang}.pdf`, '_blank');
  }

}
