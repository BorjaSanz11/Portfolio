import { Injectable, isDevMode } from '@angular/core';
import { inject as injectAnalytics } from '@vercel/analytics';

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
 * **Solo visitas, sin eventos propios.** Los eventos personalizados (`track()`) existen en el
 * paquete pero **son exclusivos del plan Pro**: la tabla de limites da "Custom Events: -" para
 * Hobby, y la propia documentacion lista "send custom events" entre los motivos para actualizar.
 * Se llego a implementar `cv_download`, `language_change` y `theme_change` y se retiraron al
 * comprobarlo: no aportaban nada y no hay garantia de que no consumieran de la cuota de 50.000
 * eventos al mes. Si algun dia se pasa a Pro, volver a ponerlos son cuatro lineas.
 *
 * @see https://vercel.com/docs/analytics/limits-and-pricing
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

}
