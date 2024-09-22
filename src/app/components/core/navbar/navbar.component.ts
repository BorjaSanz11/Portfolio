import { Component } from '@angular/core';
import { LanguageSelectorComponent } from '../../shared';
import { TranslateModule } from '@ngx-translate/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { ButtonComponent } from '../../widgets';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

const components: any = [LanguageSelectorComponent, ButtonComponent];
const modules: any = [TranslateModule, NgbModule];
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
  standalone: true,
  imports: [...components, ...modules, ...directives],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {

  items: readonly NavbarItem[] = items;
  active: number = 0;
  isCollapsed: boolean = true;

}
