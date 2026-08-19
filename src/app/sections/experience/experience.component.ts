import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TimelineComponent } from '../../components/shared';
import { EXPERIENCE } from '../../content';

@Component({
  selector: 'app-experience',
  imports: [TimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './experience.component.html'
})
export class ExperienceComponent {

  readonly nodes = EXPERIENCE;

}
