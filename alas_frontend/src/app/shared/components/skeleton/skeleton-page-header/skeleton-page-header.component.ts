import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for page header/banner sections (centered title area).
 * Sử dụng cho phần header hoặc banner của trang, với tiêu đề chính ở giữa và tùy chọn hiển thị badge và phụ đề.
 * Usage:
 *   <app-skeleton-page-header></app-skeleton-page-header>
 *   <app-skeleton-page-header [showBadge]="true" [showSubtitle]="true"></app-skeleton-page-header>
 */
@Component({
  selector: 'app-skeleton-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="text-center max-w-3xl mx-auto mb-12">
      <!-- Badge placeholder -->
      <div
        *ngIf="showBadge"
        class="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-gray-100 to-gray-200 animate-pulse mb-6"
      >
        <div class="w-5 h-5 bg-gray-300 rounded-full"></div>
        <div class="h-4 bg-gray-300 rounded w-48"></div>
      </div>

      <!-- Title -->
      <div
        class="h-12 bg-gradient-to-r from-gray-200 to-gray-300 rounded-xl animate-pulse mb-4 w-3/4 mx-auto"
      ></div>

      <!-- Subtitle -->
      <div
        *ngIf="showSubtitle"
        class="h-6 bg-gray-200 rounded animate-pulse w-1/2 mx-auto"
      ></div>
    </div>
  `,
})
export class SkeletonPageHeaderComponent {
  @Input() showBadge = true;
  @Input() showSubtitle = true;
}
