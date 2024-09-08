import { NgClass, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

const directives: any = [NgStyle, NgClass];
const modules: any = [TranslateModule];

/**
 * `ButtonComponent`component
 */
@Component({
  selector: 'app-button',
  standalone: true,
  imports: [...directives, ...modules],
  templateUrl: './button.component.html',
  styleUrl: './button.component.scss'
})
export class ButtonComponent {
  /**
   * Text label to show in the button
   */
  @Input() label: string = '';
  /**
   * Text to show in the popover when hovering over the button
   */
  @Input() toolTip?: string = '';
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
   * Color parameters for the css function "linear-gradient".
   * Colors must be separated by colons in form of "color1, color2,..."
   */
  _gradientColors: string = '';
  @Input() set gradientColors(colors: string) {
    if (!colors) { return; }
    this._gradientColors = colors;
  }
  get gradientColors(): string { return `linear-gradient(-45deg, ${this._gradientColors})`; }
  
  @Output() click: EventEmitter<MouseEvent> = new EventEmitter<MouseEvent>();

}
