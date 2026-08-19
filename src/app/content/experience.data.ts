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
    startDate: '2018-08', endDate: '2019-04',
    logo: 'assets/images/UPV.png', url: 'https://www.upv.es/',
  },
  {
    id: 'ribaeduca',
    titleKey: 'experience.ribaeduca.title', subtitleKey: 'experience.ribaeduca.subtitle',
    timeKey: 'experience.ribaeduca.time', bodyKey: 'experience.ribaeduca.text',
    startDate: '2017-06', endDate: '2017-08',
    icon: 'fa-solid fa-children fa-bounce text-primary',
  },
  {
    id: 'freelance',
    titleKey: 'experience.freelance.title', subtitleKey: 'experience.freelance.subtitle',
    timeKey: 'experience.freelance.time', bodyKey: 'experience.freelance.text',
    startDate: '2016', endDate: '2019',
    icon: 'fa-solid fa-school fa-beat text-success-emphasis',
  },
];

/**
 * Inicio de la carrera profesional: la fecha de la entrada que sigue en curso.
 *
 * Se DERIVA de `EXPERIENCE`. Antes era una constante suelta que decia en su comentario que salia
 * de ahi, pero estaba escrita a mano y podia desincronizarse sin que nada avisara.
 */
export const CAREER_START = EXPERIENCE.find((e) => e.endDate === null)?.startDate ?? '2021-11';

/** Anos completos desde `CAREER_START`. Se calcula: un numero a fuego se desactualiza solo. */
export function yearsOfExperience(now: Date = new Date()): number {
  const [year, month] = CAREER_START.split('-');
  const months = (now.getFullYear() - Number(year)) * 12
    + (now.getMonth() - (month ? Number(month) - 1 : 0));
  return Math.max(0, Math.floor(months / 12));
}
