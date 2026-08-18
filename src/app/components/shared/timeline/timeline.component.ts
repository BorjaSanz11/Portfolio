import { NgClass } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TypeofPipe } from '../../../pipes';
import { ButtonComponent } from '../../widgets';

const directives: any = [NgClass, FontAwesomeModule];
const modules: any = [TranslateModule]
const pipes: any = [TypeofPipe];
const components: any = [ButtonComponent];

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
  imports: [...modules, ...directives, ...pipes, ...components],
  templateUrl: './timeline.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  @Input() nodes: TimelineNode[] = [];

  parseIcon(classes: string | undefined) { return parseIconClasses(classes); }

  openLink(url: string | undefined): void {
    if (!url) { return; }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

}
