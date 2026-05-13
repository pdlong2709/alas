import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for detail content area with gradient header + content sections.
 * Sử cho các trang văn bản (ví dụ: văn bản pháp lý, tình huống pháp lý) với phần header có hiệu ứng gradient và các section nội dung.
 * Usage:
 *   <app-skeleton-detail-content [sectionCount]="3"></app-skeleton-detail-content>
 *   <app-skeleton-detail-content [showStatsCard]="true" [sectionCount]="4"></app-skeleton-detail-content>
 */
@Component({
  selector: 'app-skeleton-detail-content',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Gradient Header Skeleton -->
    <div class="bg-gradient-to-r from-gray-200 to-gray-300 rounded-2xl p-8 mb-8 animate-pulse">
      <div class="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div class="flex-1 space-y-4">
          <div class="h-6 bg-gray-300/60 rounded-full w-32"></div>
          <div class="h-8 bg-gray-300/60 rounded w-3/4"></div>
          <div class="flex gap-2">
            <div class="h-6 bg-gray-300/60 rounded-full w-24"></div>
            <div class="h-6 bg-gray-300/60 rounded-full w-28"></div>
          </div>
          <div class="h-4 bg-gray-300/60 rounded w-full"></div>
          <div class="h-4 bg-gray-300/60 rounded w-2/3"></div>
        </div>
        <div
          *ngIf="showStatsCard"
          class="bg-gray-300/30 rounded-xl p-4 border border-gray-400/20 w-full md:w-52"
        >
          <div class="space-y-3">
            <div *ngFor="let i of [1,2,3]" class="flex items-center justify-between">
              <div class="h-3 bg-gray-300/60 rounded w-16"></div>
              <div class="h-4 bg-gray-300/60 rounded w-20"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Content Sections Skeleton -->
    <div class="space-y-8">
      <div
        *ngFor="let i of sections"
        class="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden animate-pulse"
      >
        <div class="border-b border-gray-200 p-6">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 bg-gray-200 rounded-xl"></div>
            <div class="h-6 bg-gray-200 rounded w-48"></div>
          </div>
        </div>
        <div class="p-8 space-y-3">
          <div class="h-4 bg-gray-200 rounded w-full"></div>
          <div class="h-4 bg-gray-200 rounded w-5/6"></div>
          <div class="h-4 bg-gray-200 rounded w-4/6"></div>
          <div *ngIf="i % 2 === 0" class="h-4 bg-gray-200 rounded w-3/4"></div>
        </div>
      </div>
    </div>
  `,
})
export class SkeletonDetailContentComponent {
  @Input() sectionCount = 3;
  @Input() showStatsCard = true;

  get sections(): number[] {
    return Array.from({ length: this.sectionCount }, (_, i) => i);
  }
}
