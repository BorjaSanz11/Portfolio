import { Component } from '@angular/core';
import { CardComponent, CircularButtonComponent } from '../../components/widgets';

const widgets: any = [CardComponent];

const techs: Array<Partial<CircularButtonComponent>> = [
  { tooltip: 'Angular', image: 'assets/images/carousel/Angular/angular_gradient_w60.png', classList: 'bg-offwhite text-danger-emphasis border border-danger-subtle', link: 'https://angular.dev/' },
  { tooltip: 'TypeScript', image: 'assets/images/carousel/TypeScript/ts-logo-128_w60.png', classList: 'bg-offwhite text-primary border border-primary', link: 'https://www.typescriptlang.org/' },
  { tooltip: 'Node.js', image: 'assets/images/carousel/Nodejs/nodejsStackedDark_w60.png', classList: 'bg-offwhite text-success-emphasis border border-success-subtle', link: 'https://nodejs.org/' },
  { tooltip: 'MongoDB', image: 'assets/images/carousel/MongoDB/MongoDB_Logomark_ForestGreen_w60.png', classList: 'bg-offwhite text-success border border-success', link: 'https://www.mongodb.com/' },  
  /* { tooltip: 'HTML', icon: 'fa-brands fa-html5 fa-3x', classList: 'bg-offwhite text-warning' },
  { tooltip: 'CSS', icon: 'fa-brands fa-css3-alt fa-3x', classList: 'bg-offwhite text-primary' },
  { tooltip: 'Bootstrap', icon: 'fa-brands fa-bootstrap fa-3x', classList: 'bg-offwhite text-primary-emphasis' }, */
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
      title: 'projects.vigia.title', subtitle: 'projects.vigia.subtitle', text: 'projects.vigia.text', media: { path: 'JhAwU8AoZSg', type: 'video' }, buttons: techs,
    },
    {
      title: 'projects.bolsa.title', text: 'projects.bolsa.text', media: { path: 'Cw7chxYzoos', type: 'video' }, buttons: techs,
    },
    {
      title: 'projects.seamless.title', subtitle: 'projects.seamless.subtitle', text: 'projects.seamless.text', media: { type: 'image', path: 'assets/images/projects/seamless.png' }, buttons: techs,
    },
  ] as Array<CardComponent>;

}
