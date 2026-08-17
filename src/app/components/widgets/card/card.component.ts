import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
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
  imports: [...directives, ...widgets, ...modules, ...pipes],
  templateUrl: './card.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  lineNumber: number = 3;
  showMoreText: boolean = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngOnInit(): void { window.addEventListener('resize', this.onResize.bind(this)); }

  ngAfterViewInit(): void { this.onResize(); }

  ngOnDestroy(): void { window.removeEventListener('resize', this.onResize); }

  onResize(): void {
    for (const containerKey of ['media']) { this.setContainerDimentions(containerKey); }
    this.cdr.detectChanges();
  }

  setContainerDimentions(containerKey: string): void {
    const container: any = (this as any)[`${containerKey}Container`]?.nativeElement;
    if (!container) { return; }
    const containerSize: { width: number; height: number } = (this as any)[`${containerKey}ContainerSize`];
    [containerSize.height, containerSize.width] = [container.offsetHeight, container.offsetWidth];    
    this.setLineNumber();
  }

  setLineNumber(): void {
    if (!this.mediaContainer?.nativeElement) { return; }
    this.lineNumber = Math.floor(
      (this.mediaContainerSize.height - 32)
      / (Number(window.getComputedStyle(this.mediaContainer.nativeElement).lineHeight?.split('px')[0]) ?? 0),
    );
  }

}
