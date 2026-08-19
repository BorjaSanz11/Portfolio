/** 'YYYY' o 'YYYY-MM'. */
export type YearMonth = `${number}` | `${number}-${number}`;

/**
 * Entrada de una linea temporal: vale igual para experiencia laboral y para formacion, que es
 * exactamente por lo que las dos secciones comparten `TimelineComponent`.
 *
 * Las fechas van en formato maquina ademas de la clave de i18n con el periodo ya redactado. Eso
 * permite CALCULAR cosas (los anos de experiencia) y ORDENAR sin depender de como este escrito
 * el periodo en cada idioma.
 *
 * Las dos representaciones tienen que decir lo mismo. Si divergen, manda el texto: es lo que ve
 * el usuario.
 */
export interface TimelineEntry {
  readonly id: string;
  readonly titleKey: string;
  readonly subtitleKey?: string;
  /** Clave con el periodo ya redactado ("nov. 2021 - actualidad"). */
  readonly timeKey: string;
  /** Clave del cuerpo. SIEMPRE apunta a un `string[]` en los JSON. */
  readonly bodyKey: string;
  /**
   * 'YYYY-MM' cuando se conoce el mes, 'YYYY' cuando no. No se inventa el mes: en la primera
   * version de este modelo se rellenaron meses a ojo y cinco entradas acabaron con fechas que
   * no coincidian con el periodo que la propia web mostraba.
   */
  readonly startDate: YearMonth;
  /** Igual que `startDate`, o `null` si sigue en curso. De aqui salen los anos de experiencia. */
  readonly endDate: YearMonth | null;
  readonly logo?: string;
  readonly icon?: string;
  readonly url?: string;
}
