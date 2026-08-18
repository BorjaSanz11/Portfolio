import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TimelineComponent, TimelineNode } from '../../components/shared';

const components: any = [TimelineComponent];

const timelineNodes: TimelineNode[] = [
  { title: 'experience.fv.title', subtitle: 'experience.fv.subtitle', time: 'experience.fv.time', text: 'experience.fv.text', image: 'assets/images/FV_w60.webp', link: 'https://www.fundacion.valenciaport.com/' },
  { title: 'experience.upv.title', subtitle: 'experience.upv.subtitle', time: 'experience.upv.time', text: 'experience.upv.text', image: 'assets/images/UPV.png', link: 'https://www.upv.es/' },
  { title: 'experience.ribaeduca.title', subtitle: 'experience.ribaeduca.subtitle', time: 'experience.ribaeduca.time', text: 'experience.ribaeduca.text', icon: 'fa-solid fa-children fa-bounce text-primary' },
  { title: 'experience.freelance.title', subtitle: 'experience.freelance.subtitle', time: 'experience.freelance.time', text: 'experience.freelance.text', icon: 'fa-solid fa-school fa-beat text-success-emphasis' },
];

@Component({
  selector: 'app-experience',
  imports: [...components],
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './experience.component.html'
})
export class ExperienceComponent {

  timelineNodes: TimelineNode[] = timelineNodes;

}
