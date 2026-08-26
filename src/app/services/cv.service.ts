import { Injectable, inject } from '@angular/core';
import { AnalyticsService } from './analytics.service';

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

  private readonly analytics = inject(AnalyticsService);

  download(): void {
    const lang = localStorage.getItem('lang')?.toUpperCase() || CvService.DEFAULT_LANG;
    // La descarga del CV es la unica conversion real de la web: alguien ha leido lo suficiente
    // como para querer el documento. Se registra el idioma para saber a que publico llega.
    this.analytics.event('cv_download', { lang });
    window.open(`assets/files/CV_Portfolio_${lang}.pdf`, '_blank');
  }

}
