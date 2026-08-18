import { NgClass, NgStyle } from '@angular/common';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { parseIconClasses } from '../../../services';
import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

const directives: any = [NgStyle, NgClass, FontAwesomeModule];
const modules: any = [TranslateModule];

/**
 * `ButtonComponent`component
 */
@Component({
  selector: 'app-button',
  imports: [...directives, ...modules],
  templateUrl: './button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './button.component.scss'
})
export class ButtonComponent {
  /**
   * Text label to show in the button
   */
  @Input() label: string = '';
  /**
   * Styling classes for the button
   */
  @Input() buttonClass?: string = '';
  /**
   * Inline styling for the button
   */
  @Input() buttonStyle?: string = '';
  /**
   * Styling class for the popover
   */
  @Input() hoverClass?: string = '';
  /**
   * Icon to show in the button
   */
  @Input() icon?: string = '';
  /**
   * Path to the image to be shown inside the button. Works in a similar way to an icon
   */
  @Input() imageSourcePath?: string = '';
  /**
   * Styling classes for the image
   */
  @Input() imageClass?: string = '';
  /**
   * Accessible name, for buttons whose only content is an icon or an image.
   * Expects an i18n key.
   */
  @Input() ariaLabel?: string;
  /**
   * Color parameters for the css function "linear-gradient".
   * Colors must be separated by colons in form of "color1, color2,..."
   *
   * The raw value and the derived CSS are kept apart on purpose. The previous setter/getter
   * pair returned something different from what went in, and never returned an empty string:
   * with no colours it produced "linear-gradient(-45deg, )", which is truthy. Every button
   * therefore got the `.gradient` class and an invalid `background-image`.
   */
  @Input() gradientColors: string = '';

  get gradientCss(): string {
    return this.gradientColors ? `linear-gradient(-45deg, ${this.gradientColors})` : '';
  }

  /** Traduce la cadena de clases a lo que espera <fa-icon>. null si no es de FontAwesome. */
  parsedIcon() { return parseIconClasses(this.icon); }

  @Output() clicked: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

}
