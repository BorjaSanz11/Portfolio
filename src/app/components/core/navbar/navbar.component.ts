import { Component, ChangeDetectionStrategy } from '@angular/core';
import { LanguageSelectorComponent } from '../../shared';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';

const components: any = [LanguageSelectorComponent];
const modules: any = [TranslateModule, NgbModule, FontAwesomeModule];
const directives: any = [NgClass, NgTemplateOutlet];

interface NavbarItem {
  name: string;
  path?: string;
}

const items: readonly NavbarItem[] = [
  { name: 'sections.presentation' }, { name: 'sections.skills' }, { name: 'sections.workingExperience' }, { name: 'sections.projects' }, { name: 'sections.aboutMe' },
];

@Component({
  selector: 'app-navbar',
  imports: [...components, ...modules, ...directives],
  templateUrl: './navbar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  items: readonly NavbarItem[] = items;
  active: number = 0;
  isCollapsed: boolean = true;

}
