import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CardComponent } from '../../components/widgets';
import { PROJECTS } from '../../content';

@Component({
  selector: 'app-projects',
  imports: [CardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './projects.component.html'
})
export class ProjectsComponent {

  readonly projects = PROJECTS;

}
