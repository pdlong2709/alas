import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * A basic skeleton placeholder block with pulse animation.
 *
 * Usage:
 *   <app-skeleton-block width="w-48" height="h-6"></app-skeleton-block>
 *   <app-skeleton-block width="w-full" height="h-12" rounded="rounded-xl"></app-skeleton-block>
 *   <app-skeleton-block circle diameter="w-10 h-10"></app-skeleton-block>
 */
@Component({
  selector: 'app-skeleton-block',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="animate-pulse"
      [ngClass]="[
        circle ? 'rounded-full' : rounded,
        circle ? diameter : width + ' ' + height,
        gradient ? 'bg-gradient-to-r from-gray-200 to-gray-300' : bgColor
      ]"
    ></div>
  `,
})
export class SkeletonBlockComponent {
  /** Width class (e.g. 'w-full', 'w-48', 'w-3/4') */
  @Input() width = 'w-full';

  /** Height class (e.g. 'h-4', 'h-6', 'h-12') */
  @Input() height = 'h-4';

  /** Border radius class */
  @Input() rounded = 'rounded';

  /** Background color class */
  @Input() bgColor = 'bg-gray-200';

  /** Whether to use gradient background */
  @Input() gradient = false;

  /** Whether this is a circle (e.g. avatar placeholder) */
  @Input() circle = false;

  /** Diameter classes for circle mode (e.g. 'w-10 h-10') */
  @Input() diameter = 'w-10 h-10';
}
