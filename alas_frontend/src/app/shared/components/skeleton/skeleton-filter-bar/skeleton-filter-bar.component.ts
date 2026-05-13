import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for filter/search bar sections.
 * Sử dụng cho các thanh lọc hoặc tìm kiếm, với tùy chọn hiển thị header tìm kiếm và số lượng bộ lọc.
 * Usage:
 *   <app-skeleton-filter-bar [filterCount]="4"></app-skeleton-filter-bar>
 *   <app-skeleton-filter-bar [filterCount]="3" [showSearchHeader]="true"></app-skeleton-filter-bar>
 */
@Component({
  selector: 'app-skeleton-filter-bar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-pulse">
      <div *ngIf="showSearchHeader" class="flex items-center justify-between mb-6">
        <div class="h-6 bg-gray-200 rounded w-32"></div>
        <div class="h-10 bg-gray-200 rounded-lg w-48"></div>
      </div>
      <div [ngClass]="['grid gap-4', gridCols]">
        <div
          *ngFor="let i of items"
          class="h-12 bg-gray-200 rounded-lg"
        ></div>
      </div>
    </div>
  `,
})
export class SkeletonFilterBarComponent {
  @Input() filterCount = 4;
  @Input() showSearchHeader = true;
  @Input() gridCols = 'grid-cols-1 md:grid-cols-4';

  get items(): number[] {
    return Array.from({ length: this.filterCount }, (_, i) => i);
  }
}
