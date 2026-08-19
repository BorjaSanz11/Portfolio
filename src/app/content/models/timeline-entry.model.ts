/**
 * Entrada de una linea temporal: vale igual para experiencia laboral y para formacion, que es
 * exactamente por lo que las dos secciones comparten `TimelineComponent`.
 *
 * Las fechas van en formato maquina (`YYYY-MM`) ademas de la clave de i18n con el texto
 * mostrado. Eso permite CALCULAR cosas (los anos de experiencia) en vez de mantenerlas a mano,
 * y ordenar sin depender de como este redactado el periodo en cada idioma.
 */
export interface TimelineEntry {
  readonly id: string;
  readonly titleKey: string;
  readonly subtitleKey?: string;
  /** Clave con el periodo ya redactado ("nov. 2021 - actualidad"). */
  readonly timeKey: string;
  /** Clave del cuerpo. SIEMPRE apunta a un `string[]` en los JSON. */
  readonly bodyKey: string;
  /** 'YYYY-MM'. */
  readonly startDate: string;
  /** 'YYYY-MM', o `null` si sigue en curso. De aqui salen los anos de experiencia. */
  readonly endDate: string | null;
  readonly logo?: string;
  readonly icon?: string;
  readonly url?: string;
}
