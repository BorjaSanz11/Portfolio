import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

const directives: any = [NgClass];
const modules: any = [TranslateModule]

export interface TimelineNode {
  title?: string;
  subtitle?: string;
  time?: string;
  text?: string;
  image?: string;
  icon?: string;
}

@Component({
  selector: 'app-timeline',
  standalone: true,
  imports: [...modules, ...directives],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  @Input() nodes: TimelineNode[] = [];
  @Input() classList?: string = '';

}
