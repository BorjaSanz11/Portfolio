import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CardComponent, CardData, CircularButtonData } from '../../components/widgets';

const fvTechs: CircularButtonData[] = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-surface text-danger-emphasis', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-surface text-primary-emphasis', link: 'https://www.typescriptlang.org/' },
  { tooltip: 'Node.js', image: 'assets/images/carousel/Nodejs/nodejsStackedDark_w60.png', classList: 'bg-surface text-success-emphasis', link: 'https://nodejs.org/' },
  { tooltip: 'MongoDB', image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png', classList: 'bg-surface text-success-emphasis', link: 'https://www.mongodb.com/' },
  { tooltip: 'Jira', image: 'assets/images/carousel/Jira/mark-gradient-blue-jira.png', classList: 'bg-surface text-primary-emphasis', link: 'https://www.atlassian.com/es/software/jira' }  ,
  { tooltip: 'Rancher', image: 'assets/images/carousel/Rancher/Rancher.png', classList: 'bg-surface text-primary-emphasis', link: 'https://www.rancher.com/' },
  { tooltip: 'Jenkins', image: 'assets/images/carousel/Jenkins/Jenkins_w60.png', classList: 'bg-surface text-danger-emphasis', link: 'https://www.jenkins.io/' },
];

const pcsTechs: CircularButtonData[] = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-surface text-danger-emphasis', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-surface text-primary-emphasis', link: 'https://www.typescriptlang.org/' },
  { tooltip: '.NET', image: 'assets/images/carousel/NET/MS_NET.jpg', classList: 'bg-surface text-primary-emphasis', link: 'https://dotnet.microsoft.com/es-es/' },
  { tooltip: 'MongoDB', image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png', classList: 'bg-surface text-success-emphasis', link: 'https://www.mongodb.com/' },
  { tooltip: 'Azure DevOps', image: 'assets/images/carousel/DevOps/DevOps.png', classList: 'bg-surface text-primary-emphasis text-center', link: 'https://azure.microsoft.com/es-es/products/devops' },
];

const libTechs: CircularButtonData[] = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-surface text-danger-emphasis', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-surface text-primary-emphasis', link: 'https://www.typescriptlang.org/' },
  { tooltip: 'Bootstrap', image: 'assets/images/carousel/Bootstrap/bootstrap-logo_w60.png', classList: 'bg-surface text-primary-emphasis', link: 'https://getbootstrap.com/' },
  { tooltip: 'Git', image: 'assets/images/carousel/Git/Git_w60.png', classList: 'bg-surface text-danger-emphasis', link: 'https://git-scm.com/' },
  { tooltip: 'Azure DevOps', image: 'assets/images/carousel/DevOps/DevOps.png', classList: 'bg-surface text-primary-emphasis text-center', link: 'https://azure.microsoft.com/es-es/products/devops' },
];

@Component({
  selector: 'app-projects',
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects.component.html'
})
export class ProjectsComponent {

  cards: CardData[] = [
    {
      title: 'projects.pcs.title', subtitle: 'projects.pcs.subtitle', text: 'projects.pcs.text', media: { type: 'image', path: 'assets/images/projects/ValenciaportPCS.png' }, buttons: pcsTechs,
    },
    {
      title: 'projects.transporte.title', subtitle: 'projects.transporte.subtitle', text: 'projects.transporte.text', media: { type: 'image', path: 'assets/images/projects/ValenciaportPCS.png' }, buttons: pcsTechs,
    },
    {
      // Sin medio a proposito: es una libreria interna, no tiene pantalla que ensenar. La
      // tarjeta pasa a ancho completo (col-md-12) y el texto se recorta por numero de lineas.
      title: 'projects.libreria.title', subtitle: 'projects.libreria.subtitle', text: 'projects.libreria.text', buttons: libTechs,
    },
    {
      title: 'projects.vigia.title', subtitle: 'projects.vigia.subtitle', text: 'projects.vigia.text', media: { path: 'JhAwU8AoZSg', type: 'video' }, buttons: fvTechs,
    },
    {
      title: 'projects.bolsa.title', subtitle: 'projects.bolsa.subtitle', text: 'projects.bolsa.text', media: { path: 'Cw7chxYzoos', type: 'video' }, buttons: fvTechs,
    },
    {
      title: 'projects.seamless.title', subtitle: 'projects.seamless.subtitle', text: 'projects.seamless.text', media: { type: 'video', path: 'nRx_toc24nw' }, buttons: fvTechs,
    },
  ];

}
