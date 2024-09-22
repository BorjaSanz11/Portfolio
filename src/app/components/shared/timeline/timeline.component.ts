import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TypeofPipe } from '../../../pipes';

const directives: any = [NgClass];
const modules: any = [TranslateModule]
const pipes: any = [TypeofPipe];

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
  imports: [...modules, ...directives, ...pipes],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss'
})
export class TimelineComponent {

  @Input() nodes: TimelineNode[] = [];

}
