import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TypeofPipe } from '../../pipes';

const modules: any = [TranslateModule];
const pipes: any = [TypeofPipe];

@Component({
  selector: 'app-about-me',
  imports: [...modules, ...pipes],
  templateUrl: './about-me.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent {

}
