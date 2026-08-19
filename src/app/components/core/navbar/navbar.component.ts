import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LanguageSelectorComponent, ThemeToggleComponent } from '../../shared';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NAVIGATION } from '../../../content';


@Component({
  selector: 'app-navbar',
  imports: [LanguageSelectorComponent, ThemeToggleComponent, TranslateModule, NgbModule, FontAwesomeModule, NgClass, NgTemplateOutlet],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  readonly items = NAVIGATION;
  active = 0;
  isCollapsed = true;

}
