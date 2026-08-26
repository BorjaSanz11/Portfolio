import { Injectable, isDevMode } from '@angular/core';
import { inject as injectAnalytics, track } from '@vercel/analytics';

/**
 * Estadisticas de uso con Vercel Web Analytics.
 *
 * Se eligio frente a Google Analytics por un motivo que no es tecnico: **no usa cookies**. Los
 * visitantes se identifican con un hash derivado de la peticion que se descarta a las 24 h, no se
 * guarda la IP y no hay identificadores entre sitios. Al no tratarse datos personales ni haber
 * almacenamiento en el dispositivo, no hace falta banner de consentimiento; con Google Analytics
 * si haria falta, y meter un banner de cookies en un portfolio es un mal negocio.
 *
 * El coste es despreciable: el script son 1,3 kB comprimidos frente a los ~412 kB del bundle.
 *
 * Datos que recoge: URL, referrer, pais y ciudad, sistema operativo, navegador y tipo de
 * dispositivo. Nada mas.
 *
 * @see https://vercel.com/docs/analytics/privacy-policy
 */
@Injectable({ providedIn: 'root' })
export class AnalyticsService {

  /**
   * Arranca la recogida. Lo llama `AppComponent`, igual que a `FontawesomeService`.
   *
   * `mode` se deriva de `isDevMode()` de Angular y no de la deteccion automatica del paquete:
   * esa se apoya en variables de entorno tipo `NODE_ENV` que un build de Angular no expone al
   * navegador, asi que sin esto una sesion de `ng serve` acabaria contando como trafico real.
   */
  start(): void {
    injectAnalytics({ mode: isDevMode() ? 'development' : 'production' });
  }

  /**
   * Registra un evento propio.
   *
   * Las visitas solas dicen poco en una web de una sola pagina: sin router, una visita es un
   * evento y ya. Lo que de verdad interesa saber es si la web sirve para algo, y eso son las
   * descargas de CV, el idioma que elige la gente y poco mas.
   *
   * En desarrollo no se envia nada: `injectAnalytics` en modo `development` deja los eventos en
   * la consola en vez de mandarlos.
   *
   * Nunca se pasan datos personales aqui. Cuentan contra la misma cuota de 50.000 eventos al mes
   * del plan gratuito, que para este trafico sobra de largo.
   */
  event(nombre: string, datos?: Record<string, string | number | boolean | null>): void {
    track(nombre, datos);
  }

}
