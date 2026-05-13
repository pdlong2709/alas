import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for stat/metric cards row.
 * Sử dụng cho các card hiển thị số liệu hoặc chỉ số, với phần header có icon và title, cùng phần nội dung chính là số liệu lớn.
 * Usage:
 *   <app-skeleton-stat-cards [count]="4"></app-skeleton-stat-cards>
 *   <app-skeleton-stat-cards [count]="5" gridCols="grid-cols-2 lg:grid-cols-5"></app-skeleton-stat-cards>
 */
@Component({
  selector: 'app-skeleton-stat-cards',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div [ngClass]="['grid gap-6', gridCols]">
      <div
        *ngFor="let i of items"
        class="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 animate-pulse"
      >
        <div class="flex items-center justify-between mb-4">
          <div class="w-12 h-12 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl"></div>
          <div class="w-16 h-8 bg-gray-100 rounded-full"></div>
        </div>
        <div class="h-4 bg-gray-200 rounded w-20 mb-2"></div>
        <div class="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded w-32"></div>
      </div>
    </div>
  `,
})
export class SkeletonStatCardsComponent {
  /** Number of stat cards to display */
  @Input() count = 4;

  /** Tailwind grid columns class */
  @Input() gridCols = 'grid-cols-1 md:grid-cols-4';

  get items(): number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }
}
