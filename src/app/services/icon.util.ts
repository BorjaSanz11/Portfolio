import { IconProp } from '@fortawesome/fontawesome-svg-core';

/** Lo que se extrae de una cadena de clases al estilo "fa-solid fa-bars fa-2x text-primary". */
export interface ParsedIcon {
  readonly icon: IconProp;
  /** Tamano de FontAwesome (2x, 3x, lg...), si venia en la cadena. */
  readonly size?: string;
  /** Animacion de FontAwesome (bounce, beat, flip...), si venia en la cadena. */
  readonly animation?: string;
  /** Clases que no son de FontAwesome y hay que conservar (colores de Bootstrap, etc). */
  readonly extraClasses: string;
}

const STYLE_TO_PREFIX: Readonly<Record<string, string>> = {
  'fa-solid': 'fas', fas: 'fas',
  'fa-regular': 'far', far: 'far',
  'fa-brands': 'fab', fab: 'fab',
};

/**
 * Alias de FontAwesome 5 que en la 6 se renombraron. Un nombre no registrado hace que
 * <fa-icon> LANCE, y una excepcion en el render tumba la pagina entera: paso con
 * 'info-circle', que en FA6 es 'circle-info'.
 */
const FA5_ALIASES: Readonly<Record<string, string>> = {
  'info-circle': 'circle-info',
  'times-circle': 'circle-xmark',
  'chevron-circle-down': 'circle-chevron-down',
  'external-link-square-alt': 'square-up-right',
  'arrow-alt-circle-down': 'circle-down',
};

const SIZES = new Set(['fa-2xs', 'fa-xs', 'fa-sm', 'fa-lg', 'fa-xl', 'fa-2xl', 'fa-1x', 'fa-2x', 'fa-3x', 'fa-4x', 'fa-5x']);
const ANIMATIONS = new Set(['fa-beat', 'fa-bounce', 'fa-fade', 'fa-flip', 'fa-shake', 'fa-spin', 'fa-pulse', 'fa-beat-fade']);

/**
 * Traduce las cadenas de clases que ya usan los datos del repo a lo que espera `<fa-icon>`,
 * para no tener que reescribir todos los objetos de datos.
 *
 * Devuelve `null` cuando la cadena no es de FontAwesome; el caso real es el selector de
 * idioma, que reutiliza el mismo input para las clases de `flag-icons` ("fi fi-gb").
 */
export function parseIconClasses(classes: string | undefined | null): ParsedIcon | null {
  if (!classes) { return null; }

  const tokens = classes.trim().split(/\s+/);
  let prefix: string | undefined;
  let iconName: string | undefined;
  let size: string | undefined;
  let animation: string | undefined;
  const extras: string[] = [];

  for (const token of tokens) {
    if (STYLE_TO_PREFIX[token]) { prefix = STYLE_TO_PREFIX[token]; continue; }
    if (SIZES.has(token)) { size = token.replace('fa-', ''); continue; }
    if (ANIMATIONS.has(token)) { animation = token.replace('fa-', ''); continue; }
    if (token.startsWith('fa-') && !iconName) { iconName = token.slice(3); continue; }
    extras.push(token);
  }

  if (!iconName) { return null; }
  iconName = FA5_ALIASES[iconName] ?? iconName;
  // Sin estilo explicito, FontAwesome asume solid.
  return { icon: [(prefix ?? 'fas') as never, iconName as never], size, animation, extraClasses: extras.join(' ') };
}
