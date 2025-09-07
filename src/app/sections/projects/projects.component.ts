import { Component } from '@angular/core';
import { CardComponent, CircularButtonComponent } from '../../components/widgets';

const widgets: any = [CardComponent];

const fvTechs: Array<Partial<CircularButtonComponent>> = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-offwhite text-danger-emphasis border border-danger-subtle', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-offwhite text-primary border border-primary', link: 'https://www.typescriptlang.org/' },
  { tooltip: 'Node.js', image: 'assets/images/carousel/Nodejs/nodejsStackedDark_w60.png', classList: 'bg-offwhite text-success-emphasis border border-success-subtle', link: 'https://nodejs.org/' },
  { tooltip: 'MongoDB', image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png', classList: 'bg-offwhite text-success border border-success', link: 'https://www.mongodb.com/' },
  { tooltip: 'Jira', image: 'assets/images/carousel/Jira/mark-gradient-blue-jira.png', classList: 'bg-offwhite text-primary border border-primary-subtle', link: 'https://www.atlassian.com/es/software/jira' }  ,
  { tooltip: 'Rancher', image: 'assets/images/carousel/Rancher/Rancher.png', classList: 'bg-offwhite text-primary border border-primary', link: 'https://www.rancher.com/' },
  { tooltip: 'Jenkins', image: 'assets/images/carousel/Jenkins/Jenkins_w60.png', classList: 'bg-offwhite text-danger border border-danger', link: 'https://www.jenkins.io/' },
];

const pcsTechs: Array<Partial<CircularButtonComponent>> = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-offwhite text-danger-emphasis border border-danger-subtle', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-offwhite text-primary border border-primary', link: 'https://www.typescriptlang.org/' },
  { tooltip: '.NET', image: 'assets/images/carousel/NET/MS_NET.jpg', classList: 'bg-offwhite text-primary-subtle border border-primary-subtle', link: 'https://dotnet.microsoft.com/es-es/' },
  { tooltip: 'MongoDB', image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png', classList: 'bg-offwhite text-success border border-success', link: 'https://www.mongodb.com/' },
  { tooltip: 'Azure DevOps', image: 'assets/images/carousel/DevOps/DevOps.png', classList: 'bg-offwhite text-primary text-center border border-primary', link: 'https://azure.microsoft.com/es-es/products/devops' },
];

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [...widgets],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent {

  cards: Array<CardComponent> = [
    {
      title: 'projects.pcs.title', subtitle: 'projects.pcs.subtitle', text: 'projects.pcs.text', media: { type: 'image', path: 'assets/images/projects/ValenciaportPCS.png' }, buttons: pcsTechs,
    },
    {
      title: 'projects.vigia.title', subtitle: 'projects.vigia.subtitle', text: 'projects.vigia.text', media: { path: 'JhAwU8AoZSg', type: 'video' }, buttons: fvTechs,
    },
    {
      title: 'projects.bolsa.title', text: 'projects.bolsa.text', media: { path: 'Cw7chxYzoos', type: 'video' }, buttons: fvTechs,
    },
    {
      title: 'projects.seamless.title', subtitle: 'projects.seamless.subtitle', text: 'projects.seamless.text', media: { type: 'image', path: 'assets/images/projects/seamless.png' }, buttons: fvTechs,
    },
  ] as Array<CardComponent>;

}
