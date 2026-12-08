import { TimelineEntry, YearMonth } from './models';
import { byMostRecent } from './timeline.util';

/** Experiencia laboral, en orden cronologico inverso. */
export const EXPERIENCE: readonly TimelineEntry[] = [
  {
    id: 'eaship',
    titleKey: 'experience.eaship.title', subtitleKey: 'experience.eaship.subtitle',
    timeKey: 'experience.eaship.time', bodyKey: 'experience.eaship.text',
    startDate: '2026-10', endDate: null,
    logo: 'assets/images/eaship.svg', url: 'https://eaship.io/',
  },
  {
    id: 'fv',
    titleKey: 'experience.fv.title', subtitleKey: 'experience.fv.subtitle',
    timeKey: 'experience.fv.time', bodyKey: 'experience.fv.text',
    startDate: '2021-11', endDate: '2026-10',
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
 * Inicio de la carrera profesional: el de la cadena de empleos sin hueco que llega hasta hoy.
 *
 * Se DERIVA de `EXPERIENCE`. Antes era una constante suelta que decia en su comentario que salia
 * de ahi, pero estaba escrita a mano y podia desincronizarse sin que nada avisara.
 *
 * No basta con la entrada en curso: al cambiar de empresa, esa entrada es la nueva y los anos
 * de experiencia caerian a cero. Se parte de ella y se retrocede mientras el empleo anterior
 * termine el mismo mes o el anterior al inicio del siguiente. Un hueco mayor corta la cadena,
 * que es lo que separa la carrera de ingenieria de los trabajos de estudiante.
 */
export const CAREER_START: YearMonth = careerStart(EXPERIENCE) ?? '2021-11';

function careerStart(entries: readonly TimelineEntry[]): YearMonth | undefined {
  const sorted = byMostRecent(entries);
  let current = sorted.find((e) => e.endDate === null);
  if (!current) { return undefined; }
  for (const previous of sorted.slice(sorted.indexOf(current) + 1)) {
    if (previous.endDate === null
      || monthIndex(previous.endDate) < monthIndex(current.startDate) - 1) { break; }
    current = previous;
  }
  return current.startDate;
}

/** 'YYYY-MM' -> meses absolutos. Un ano suelto cuenta como enero. */
function monthIndex(date: YearMonth): number {
  const [year, month] = date.split('-');
  return Number(year) * 12 + (month ? Number(month) - 1 : 0);
}

/** Anos completos desde `CAREER_START`. Se calcula: un numero a fuego se desactualiza solo. */
export function yearsOfExperience(now: Date = new Date()): number {
  const [year, month] = CAREER_START.split('-');
  const months = (now.getFullYear() - Number(year)) * 12
    + (now.getMonth() - (month ? Number(month) - 1 : 0));
  return Math.max(0, Math.floor(months / 12));
}
