import { Pipe, PipeTransform } from '@angular/core';

/**
 * Normaliza a `string[]` lo que devuelve el pipe `translate`.
 *
 * Las claves de cuerpo de esta web son SIEMPRE `string[]`, y las plantillas las recorren con
 * `@for`. El problema es lo que pasa cuando una clave NO se resuelve: ngx-translate devuelve la
 * propia clave, que es un `string`, y `@for` sobre un `string` itera sus CARACTERES. El resultado
 * es la clave escrita en vertical, una letra por parrafo, con la seccion entera reventada.
 *
 * No es hipotetico: paso en produccion. Un navegador con un `en.json` viejo en cache no tenia las
 * claves de la seccion de formacion ni las de dos proyectos, y esas tarjetas se pintaron letra a
 * letra. Hasta la etapa 5 esto lo tapaba un `@if (parts | typeof:'string')` repetido en tres
 * plantillas; al unificar el contrato a `string[]` se borro ese pipe y con el la red de seguridad.
 *
 * Este pipe la devuelve, y en un solo sitio: un `string` suelto se trata como un parrafo unico.
 * Se degrada mal a la vista, pero de forma contenida, que es justo lo que se pide de un fallo de
 * datos.
 */
@Pipe({ name: 'paragraphs' })
export class ParagraphsPipe implements PipeTransform {

  transform(value: unknown): readonly string[] {
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string');
    }
    // Una cadena suelta es un parrafo, nunca una lista de letras.
    if (typeof value === 'string') {
      return value ? [value] : [];
    }
    return [];
  }

}
