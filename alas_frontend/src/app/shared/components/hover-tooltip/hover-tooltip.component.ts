import { Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';

export type TooltipPosition = 'top' | 'bottom' | 'auto';

@Component({
  selector: 'app-hover-tooltip',
  standalone: true,
  imports: [CommonModule, NgClass],
  templateUrl: './hover-tooltip.component.html',
  styleUrl: './hover-tooltip.component.scss',
})
export class HoverTooltipComponent implements OnDestroy {
  @Input() position: TooltipPosition = 'auto';
  @Input() widthClass = 'w-64';
  @Input() displayContent = true;
  @Input() backgroundClass = 'bg-gray-900';
  @Input() textClass = 'text-white';
  @Input() arrowClass = 'border-t-gray-900';
  @Input() arrowBottomClass = 'border-b-gray-900';

  // Simple mode: truyền label + text, không cần viết HTML content
  @Input() label: string | null = null;
  @Input() text: string | null = null;
  @Input() labelClass = 'font-semibold text-red-300 mb-1';

  resolvedPosition: 'top' | 'bottom' = 'top';
  tooltipStyle: Record<string, string> = {};
  isVisible = false;

  private hideTimeout: ReturnType<typeof setTimeout> | null = null;

  @ViewChild('wrapper', { static: true }) wrapperRef!: ElementRef<HTMLElement>;

  // Nếu truyền text thì coi như simple mode, content sẽ chỉ là text thuần, không có HTML
  get isSimpleMode(): boolean {
    return !!this.text;
  }

  onMouseEnter(): void {
    this.cancelHide();
    this.updatePosition();
    this.isVisible = true;
  }

  onMouseLeave(): void {
    this.scheduleHide();
  }

  onTooltipEnter(): void {
    this.cancelHide();
  }

  onTooltipLeave(): void {
    this.scheduleHide();
  }

  private updatePosition(): void {
    const rect = this.wrapperRef.nativeElement.getBoundingClientRect();

    if (this.position === 'auto') {
      this.resolvedPosition = rect.top < 120 ? 'bottom' : 'top';
    } else {
      this.resolvedPosition = this.position as 'top' | 'bottom';
    }

    const gap = 8;
    if (this.resolvedPosition === 'top') {
      this.tooltipStyle = {
        position: 'fixed',
        bottom: `${window.innerHeight - rect.top + gap}px`,
        left: `${rect.left}px`,
        zIndex: '10000',
      };
    } else {
      this.tooltipStyle = {
        position: 'fixed',
        top: `${rect.bottom + gap}px`,
        left: `${rect.left}px`,
        zIndex: '10000',
      };
    }
  }

  private scheduleHide(): void {
    this.hideTimeout = setTimeout(() => {
      this.isVisible = false;
    }, 150);
  }

  private cancelHide(): void {
    if (this.hideTimeout) {
      clearTimeout(this.hideTimeout);
      this.hideTimeout = null;
    }
  }

  ngOnDestroy(): void {
    this.cancelHide();
  }
}
