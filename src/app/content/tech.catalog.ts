import { TechBadge, TechId } from './models';

/**
 * Unica fuente de verdad de las tecnologias.
 *
 * Antes la misma tecnologia estaba escrita hasta tres veces: en los dos carruseles de
 * `app.component.ts` (con su atribucion de marca) y en los arrays `fvTechs`/`pcsTechs` de
 * `projects.component.ts` (con su ruta de imagen y su enlace). Cambiar el logo de Angular
 * obligaba a acertar en los tres sitios.
 *
 * Las atribuciones son cumplimiento de licencia de marca, no relleno. No se resumen ni se
 * borran; ver CLAUDE.md.
 */
export const TECH_CATALOG: Readonly<Record<TechId, TechBadge>> = {
  angular: {
    id: 'angular', label: 'Angular',
    image: 'assets/images/carousel/Angular/angular_gradient_w60.png',
    url: 'https://angular.dev/',
    styleClass: 'bg-surface text-danger-emphasis',
    attribution: 'Angular logo © Google LLC, used under CC BY 4.0.',
    licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
  typescript: {
    id: 'typescript', label: 'TypeScript',
    image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png',
    url: 'https://www.typescriptlang.org/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'TypeScript logo © Microsoft, used under the terms of the Microsoft Trademark Guidelines.',
    licenseUrl: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks/usage/general.aspx',
  },
  nodejs: {
    id: 'nodejs', label: 'Node.js',
    image: 'assets/images/carousel/Nodejs/nodejsStackedDark_w60.png',
    url: 'https://nodejs.org/',
    styleClass: 'bg-surface text-success-emphasis',
    attribution: 'Node.js logo © OpenJS Foundation, used under the OpenJS Foundation Trademark Policy.',
    licenseUrl: 'https://nodejs.org/en/about/branding',
  },
  mongodb: {
    id: 'mongodb', label: 'MongoDB',
    image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png',
    url: 'https://www.mongodb.com/',
    styleClass: 'bg-surface text-success-emphasis',
    attribution: 'MongoDB logo © MongoDB, Inc., used with permission under their Trademark Usage Guidelines.',
    licenseUrl: 'https://www.mongodb.com/legal/trademark-usage-guidelines',
  },
  bootstrap: {
    id: 'bootstrap', label: 'Bootstrap',
    image: 'assets/images/carousel/Bootstrap/bootstrap-logo_w60.png',
    url: 'https://getbootstrap.com/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'Bootstrap logo © Bootstrap, licensed under MIT License.',
    licenseUrl: 'https://getbootstrap.com/docs/5.3/about/license/',
  },
  kubernetes: {
    id: 'kubernetes', label: 'Kubernetes',
    image: 'assets/images/carousel/Kubernetes/kubernetes_w60.png',
    url: 'https://kubernetes.io/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'Kubernetes logo © The Linux Foundation, used under the terms of the CNCF Trademark Usage Guidelines.',
    licenseUrl: 'https://www.linuxfoundation.org/legal/trademark-usage',
  },
  rancher: {
    id: 'rancher', label: 'Rancher',
    image: 'assets/images/carousel/Rancher/Rancher.png',
    carouselImage: 'assets/images/carousel/Rancher/Rancher-big.png',
    url: 'https://www.rancher.com/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'Rancher logo © Rancher by SUSE, used under Rancher Brand Guidelines.',
    licenseUrl: 'https://www.rancher.com/brand-guidelines',
  },
  jenkins: {
    id: 'jenkins', label: 'Jenkins',
    image: 'assets/images/carousel/Jenkins/Jenkins_w60.png',
    url: 'https://www.jenkins.io/',
    styleClass: 'bg-surface text-danger-emphasis',
    attribution: 'Jenkins logo © Jenkins project, used under CC BY-SA 3.0.',
    licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
  },
  git: {
    id: 'git', label: 'Git',
    image: 'assets/images/carousel/Git/Git_w60.png',
    url: 'https://git-scm.com/',
    styleClass: 'bg-surface text-danger-emphasis',
    attribution: 'Git logo © Git project, used under CC BY 3.0.',
    licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  },
  jira: {
    id: 'jira', label: 'Jira',
    image: 'assets/images/carousel/Jira/mark-gradient-blue-jira.png',
    url: 'https://www.atlassian.com/es/software/jira',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'Jira logo © Atlassian, used with permission under their Trademark Guidelines.',
    licenseUrl: 'https://www.atlassian.com/legal/trademark',
  },
  dotnet: {
    id: 'dotnet', label: '.NET',
    image: 'assets/images/carousel/NET/MS_NET.jpg',
    url: 'https://dotnet.microsoft.com/es-es/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: '.NET logo © Microsoft Corporation, used under Microsoft Trademark & Brand Guidelines.',
    licenseUrl: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks',
  },
  azureDevops: {
    id: 'azureDevops', label: 'Azure DevOps',
    image: 'assets/images/carousel/DevOps/DevOps.png',
    url: 'https://azure.microsoft.com/es-es/products/devops',
    styleClass: 'bg-surface text-primary-emphasis text-center',
    attribution: 'Azure DevOps logo © Microsoft Corporation, used under Microsoft Trademark & Brand Guidelines.',
    licenseUrl: 'https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks',
  },
  // React, Vue y Python entran con Eaship (12/2026). Licencias comprobadas ese dia:
  // - React: la politica de LF Projects solo permite el logo oficial, sin alterar, como enlace a
  //   la web del proyecto; `url` cumple esa condicion, no la cambies por otra.
  // - Vue: su licencia permite expresamente el uso en portfolios, CV y webs personales.
  // - Python: la PSF exige mostrar el simbolo TM junto al logo; va dentro del SVG y en `label`.
  react: {
    id: 'react', label: 'React',
    image: 'assets/images/carousel/React/react-logo.svg',
    url: 'https://react.dev/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'React logo © React a Series of LF Projects, LLC, used under the LF Projects Trademark Policy.',
    licenseUrl: 'https://lfprojects.org/policies/trademark-policy/',
  },
  vue: {
    id: 'vue', label: 'Vue.js',
    image: 'assets/images/carousel/Vue/vue-logo.svg',
    url: 'https://vuejs.org/',
    styleClass: 'bg-surface text-success-emphasis',
    attribution: 'Vue.js logo © Evan You, used under CC BY-NC-SA 4.0.',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
  python: {
    id: 'python', label: 'Python™',
    image: 'assets/images/carousel/Python/python-logo-tm.svg',
    url: 'https://www.python.org/',
    styleClass: 'bg-surface text-primary-emphasis',
    attribution: 'Python logo © Python Software Foundation, used under the PSF Trademark Usage Policy.',
    licenseUrl: 'https://www.python.org/psf/trademarks/',
  },
};

/** Resuelve una lista de ids a sus fichas del catalogo, en el orden dado. */
export function techBadges(ids: readonly TechId[]): readonly TechBadge[] {
  return ids.map((id) => TECH_CATALOG[id]);
}
