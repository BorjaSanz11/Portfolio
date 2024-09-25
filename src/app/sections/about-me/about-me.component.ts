import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TypeofPipe } from '../../pipes';

const modules: any = [TranslateModule];
const pipes: any = [TypeofPipe];

@Component({
  selector: 'app-about-me',
  standalone: true,
  imports: [...modules, ...pipes],
  templateUrl: './about-me.component.html',
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent {

}
