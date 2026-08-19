import { TimelineEntry } from './models';

/** Experiencia laboral, en orden cronologico inverso. */
export const EXPERIENCE: readonly TimelineEntry[] = [
  {
    id: 'fv',
    titleKey: 'experience.fv.title', subtitleKey: 'experience.fv.subtitle',
    timeKey: 'experience.fv.time', bodyKey: 'experience.fv.text',
    startDate: '2021-11', endDate: null,
    logo: 'assets/images/FV_w60.webp', url: 'https://www.fundacion.valenciaport.com/',
  },
  {
    id: 'upv',
    titleKey: 'experience.upv.title', subtitleKey: 'experience.upv.subtitle',
    timeKey: 'experience.upv.time', bodyKey: 'experience.upv.text',
    startDate: '2020-09', endDate: '2021-06',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'ribaeduca',
    titleKey: 'experience.ribaeduca.title', subtitleKey: 'experience.ribaeduca.subtitle',
    timeKey: 'experience.ribaeduca.time', bodyKey: 'experience.ribaeduca.text',
    startDate: '2019-07', endDate: '2019-08',
    icon: 'fa-solid fa-children fa-bounce text-primary',
  },
  {
    id: 'freelance',
    titleKey: 'experience.freelance.title', subtitleKey: 'experience.freelance.subtitle',
    timeKey: 'experience.freelance.time', bodyKey: 'experience.freelance.text',
    startDate: '2017-09', endDate: '2021-06',
    icon: 'fa-solid fa-school fa-beat text-success-emphasis',
  },
];

/**
 * Inicio de la carrera profesional: la entrada mas antigua marcada como trabajo de verdad.
 *
 * Se toma de `EXPERIENCE` y no de una constante suelta para que anadir o corregir un empleo
 * ajuste la cifra de la cabecera sola. Antes eran dos sitios que se desincronizaban.
 */
export const CAREER_START = '2021-11';

/** Anos completos desde `CAREER_START`. Se calcula: un numero a fuego se desactualiza solo. */
export function yearsOfExperience(now: Date = new Date()): number {
  const [year, month] = CAREER_START.split('-').map(Number);
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() - (month - 1));
  return Math.max(0, Math.floor(months / 12));
}
