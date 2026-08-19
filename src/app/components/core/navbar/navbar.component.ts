import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LanguageSelectorComponent, ThemeToggleComponent } from '../../shared';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

interface NavbarItem {
  name: string;
  path?: string;
}

const items: readonly NavbarItem[] = [
  { name: 'sections.presentation' }, { name: 'sections.skills' }, { name: 'sections.workingExperience' }, { name: 'sections.education' }, { name: 'sections.projects' }, { name: 'sections.aboutMe' },
];

@Component({
  selector: 'app-navbar',
  imports: [LanguageSelectorComponent, ThemeToggleComponent, TranslateModule, NgbModule, FontAwesomeModule, NgClass, NgTemplateOutlet],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  items: readonly NavbarItem[] = items;
  active = 0;
  isCollapsed = true;

}
