import { TimelineEntry, YearMonth } from './models';

/**
 * Convierte 'YYYY' o 'YYYY-MM' en un numero comparable (YYYYMM).
 *
 * Un ano suelto se lleva al mes que corresponda segun para que se use: como inicio cuenta como
 * enero y como fin como diciembre, que es el intervalo que realmente representa.
 */
export function toComparable(fecha: YearMonth | null, extremo: 'inicio' | 'fin'): number {
  // `null` significa "sigue en curso", asi que ordena por delante de cualquier fecha cerrada.
  if (fecha === null) { return Number.MAX_SAFE_INTEGER; }
  const [year, month] = fecha.split('-');
  return Number(year) * 100 + (month ? Number(month) : (extremo === 'inicio' ? 1 : 12));
}

/**
 * Ordena de mas reciente a mas antiguo por fecha de fin, y desempata por fecha de inicio.
 *
 * Se calcula en vez de mantener el array a mano: la formacion estaba escrita agrupando titulos
 * y luego certificados, asi que en pantalla los certificados de 2024-2025 salian DESPUES del
 * grado de 2017-2021. En una linea temporal con las fechas a la vista eso se lee como un error.
 */
export function byMostRecent(entries: readonly TimelineEntry[]): readonly TimelineEntry[] {
  return [...entries].sort((a, b) =>
    toComparable(b.endDate, 'fin') - toComparable(a.endDate, 'fin')
    || toComparable(b.startDate, 'inicio') - toComparable(a.startDate, 'inicio'));
}
