import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ParagraphsPipe } from '../../pipes';

@Component({
  selector: 'app-about-me',
  imports: [TranslateModule, ParagraphsPipe],
  templateUrl: './about-me.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './about-me.component.scss'
})
export class AboutMeComponent {

}
