import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { NgClass, NgStyle, NgTemplateOutlet } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { YouTubePlayer } from '@angular/youtube-player';
import { CircularButtonComponent } from '../circular-button/circular-button.component';
import { TypeofPipe } from '../../../pipes';

const directives: any = [NgClass, NgStyle, NgTemplateOutlet];
const widgets: any = [ButtonComponent, CircularButtonComponent];
const modules: any = [TranslateModule, YouTubePlayer];
const pipes: any = [TypeofPipe];

export interface CardMediaItem {
  path?: string; type: 'image' | 'video'; classList?: string; altText?: string;
}

@Component({
  selector: 'app-card',
  standalone: true,
  imports: [...directives, ...widgets, ...modules, ...pipes],
  templateUrl: './card.component.html',
  styleUrl: './card.component.scss'
})
export class CardComponent implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('mediaContainer') mediaContainer!: ElementRef;  
  @ViewChild('headingContainer') headingContainer!: ElementRef;
  @ViewChild('textContainer') textContainer!: ElementRef;
  @ViewChild('techsContainer') techsContainer!: ElementRef;

  @Input() cardClass?: string = '';
  @Input() cardStyle?: { [klass: string]: any; } = {};
  @Input() title?: string = '';
  @Input() subtitle?: string = '';
  @Input() text?: string = '';
  @Input() media?: CardMediaItem;
  @Input() buttons?: Array<Partial<ButtonComponent | CircularButtonComponent>> = [];

  _defaultButtonGradientColors: Array<string> = new Array<string>();

  mediaContainerSize: { width: number; height: number } = { width: 0, height: 0 };
  headingContainerSize: { width: number; height: number } = { width: 0, height: 0 };
  textContainerSize: { width: number; height: number } = { width: 0, height: 0 };
  techsContainerSize: { width: number; height: number } = { width: 0, height: 0 };
  textContainerMinHeight: number = 100;
  lineHeight: number = 0;
  lineNumber: number = 3;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { window.addEventListener('resize', this.onResize.bind(this)); }

  ngAfterViewInit(): void { this.onResize(); }

  ngOnDestroy(): void { window.removeEventListener('resize', this.onResize); }

  onResize(): void {
    this.setMediaContainerDimensions();
    this.setTechsContainerDimensions();
    this.setHeadingContainerDimensions();
    this.setTextContainerDimensions();
    this.cdr.detectChanges();
  }

  setMediaContainerDimensions(): void {
    if (!this.mediaContainer?.nativeElement) { return; }
    this.mediaContainerSize.width = this.mediaContainer.nativeElement.offsetWidth;
    this.mediaContainerSize.height = this.mediaContainer.nativeElement.offsetHeight;
  }

  setHeadingContainerDimensions(): void {
    if (!this.headingContainer?.nativeElement) { return; }
    this.headingContainerSize.width = this.headingContainer.nativeElement.offsetWidth;
    this.headingContainerSize.height = this.headingContainer.nativeElement.offsetHeight;
  }

  setTechsContainerDimensions(): void {
    if (!this.techsContainer?.nativeElement) { return; }
    this.techsContainerSize.width = this.techsContainer.nativeElement.offsetWidth;
    this.techsContainerSize.height = this.techsContainer.nativeElement.offsetHeight;
  }

  setTextContainerDimensions(): void {
    if (!this.textContainer?.nativeElement) { return; }
    this.textContainerSize.width = this.textContainer.nativeElement.offsetWidth;
    this.textContainerSize.height = this.textContainer.nativeElement.offsetHeight;
    this.lineHeight = Number(window.getComputedStyle(this.textContainer.nativeElement).lineHeight?.split('px')[0]) ?? 0;
    this.lineNumber = Math.floor(
      Math.min((this.mediaContainerSize.height - this.headingContainerSize.height - this.techsContainerSize.height - 1), (this.headingContainerSize.height + this.techsContainerSize.height + this.textContainerSize.height))
      / this.lineHeight,
    );
  }

}
