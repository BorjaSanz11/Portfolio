import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { ThemeService } from '../../../services';

@Component({
  selector: 'app-theme-toggle',
  imports: [FontAwesomeModule, TranslateModule],
  templateUrl: './theme-toggle.component.html',
  styleUrl: './theme-toggle.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ThemeToggleComponent {

  protected readonly theme = inject(ThemeService);

}
