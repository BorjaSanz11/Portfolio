import { Metric, NavItem, SocialLink } from './models';
import { yearsOfExperience } from './experience.data';

/**
 * Perfiles externos. Una sola definicion.
 *
 * Estaba duplicada en `presentation.component.ts` y en `footer.component.ts`, y las dos copias
 * ya habian divergido: la del pie llevaba `text-center` y la de la cabecera no. La variacion de
 * estilo pasa a ser cosa de quien lo consume, no del dato.
 */
export const SOCIALS: readonly SocialLink[] = [
  {
    id: 'linkedin', label: 'LinkedIn',
    icon: 'fab fa-linkedin fa-2x',
    url: 'https://www.linkedin.com/in/borjasanzgresa/',
    styleClass: 'bg-surface text-primary-emphasis',
  },
  {
    id: 'github', label: 'GitHub',
    icon: 'fab fa-github fa-2x',
    url: 'https://github.com/BorjaSanz11',
    styleClass: 'bg-surface text-body-emphasis',
  },
];

/**
 * Cifras de la cabecera. Las cuatro son verificables.
 *
 * La de anos no lleva `value`: se calcula con `yearsOfExperience()` a partir de la fecha de
 * inicio en `experience.data.ts`. Antes era un numero a fuego que se desactualizaba solo cada
 * mes.
 */
export const METRICS: readonly Metric[] = [
  { id: 'years', labelKey: 'presentation.yearsOfExperience' },
  { id: 'technologies', value: 7, labelKey: 'presentation.technologiesMastered' },
  { id: 'applications', value: 5, labelKey: 'presentation.applicationsDeveloped' },
  { id: 'awards', value: 2, labelKey: 'presentation.awards' },
];

/** Menu de navegacion. El id es el ancla de la seccion correspondiente. */
export const NAVIGATION: readonly NavItem[] = [
  { id: 'presentation', labelKey: 'sections.presentation' },
  { id: 'skills', labelKey: 'sections.skills' },
  { id: 'workingExperience', labelKey: 'sections.workingExperience' },
  { id: 'education', labelKey: 'sections.education' },
  { id: 'projects', labelKey: 'sections.projects' },
  { id: 'aboutMe', labelKey: 'sections.aboutMe' },
];

/** Metrica con el valor ya resuelto: la de anos deja de ser `undefined`. */
export interface ResolvedMetric {
  readonly id: string;
  readonly value: number;
  readonly labelKey: string;
}

/**
 * Resuelve las cifras de cabecera. La unica que se calcula es la de anos; el resto se copian.
 * Se llama una vez al construir la seccion: los anos no cambian a mitad de visita.
 */
export function resolveMetrics(now?: Date): readonly ResolvedMetric[] {
  return METRICS.map(({ id, value, labelKey }) => ({
    id, labelKey, value: value ?? yearsOfExperience(now),
  }));
}
