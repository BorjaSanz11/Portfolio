import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { TypeofPipe } from '../../pipes';

@Component({
  selector: 'app-about-me',
  imports: [TranslateModule, TypeofPipe],
  templateUrl: './about-me.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent {

}
