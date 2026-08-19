import { NgClass } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';
import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { TypeofPipe } from '../../../pipes';
import { ButtonComponent } from '../../widgets';


export interface TimelineNode {
  title?: string;
  subtitle?: string;
  link?: string;
  time?: string;
  text?: string;
  image?: string;
  icon?: string;
}

@Component({
  selector: 'app-timeline',
  imports: [TranslateModule, NgClass, FontAwesomeModule, TypeofPipe, ButtonComponent],
  templateUrl: './timeline.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  readonly nodes = input<TimelineNode[]>([]);

  parseIcon(classes: string | undefined) { return parseIconClasses(classes); }

  openLink(url: string | undefined): void {
    if (!url) { return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

}
