import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for sidebar list items (e.g. document list, scenario list, notification list).
 * Sử dụng cho các danh sách có cấu trúc item với icon, title, subtitle, và metadata (ví dụ: danh sách tài liệu, tình huống, thông báo).
 * Có 3 biến thể hiển thị: 'sidebar' (dành cho sidebar), 'notification' (dành cho danh sách thông báo), và 'card' (dành cho các layout dạng card).
 * Usage:
 *   <app-skeleton-list-items [count]="4" variant="sidebar"></app-skeleton-list-items>
 *   <app-skeleton-list-items [count]="5" variant="notification"></app-skeleton-list-items>
 */
@Component({
  selector: 'app-skeleton-list-items',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Sidebar variant: icon + badge + title + subtitle -->
    <ng-container *ngIf="variant === 'sidebar'">
      <div class="space-y-1">
        <div
          *ngFor="let i of items"
          class="px-4 py-3 border-b border-gray-100 animate-pulse"
        >
          <div class="flex items-start gap-2 mb-2">
            <div class="w-8 h-8 bg-gray-200 rounded-lg"></div>
            <div class="flex-1">
              <div class="h-3 bg-gray-200 rounded w-16 mb-1"></div>
              <div class="h-2.5 bg-gray-200 rounded w-24"></div>
            </div>
          </div>
          <div class="h-4 bg-gray-200 rounded w-full mb-1"></div>
          <div class="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
          <div class="flex items-center gap-2">
            <div class="h-3 bg-gray-200 rounded-full w-16"></div>
            <div class="h-3 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
      </div>
    </ng-container>

    <!-- Notification variant: icon circle + title + lines + metadata -->
    <ng-container *ngIf="variant === 'notification'">
      <div class="divide-y divide-gray-100">
        <div *ngFor="let i of items" class="p-6 animate-pulse">
          <div class="flex items-start gap-4">
            <div class="flex-shrink-0">
              <div class="w-10 h-10 rounded-full bg-gray-200"></div>
            </div>
            <div class="flex-1">
              <div class="flex items-center gap-2 mb-2">
                <div class="h-4 w-32 bg-gray-200 rounded-full"></div>
                <div class="h-3 w-12 bg-gray-200 rounded-full"></div>
              </div>
              <div class="space-y-2 mb-3">
                <div class="h-3 w-full bg-gray-200 rounded-full"></div>
                <div class="h-3 w-3/4 bg-gray-200 rounded-full"></div>
              </div>
              <div class="flex items-center gap-3">
                <div class="h-3 w-24 bg-gray-200 rounded-full"></div>
                <div class="h-3 w-3 bg-gray-200 rounded-full"></div>
                <div class="h-3 w-20 bg-gray-200 rounded-full"></div>
              </div>
            </div>
            <div class="flex-shrink-0">
              <div class="w-2 h-2 bg-gray-200 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
    </ng-container>

    <!-- Card variant: for card-grid layouts -->
    <ng-container *ngIf="variant === 'card'">
      <div class="space-y-4">
        <div
          *ngFor="let i of items"
          class="bg-white rounded-xl border border-gray-100 p-5 animate-pulse"
        >
          <div class="flex items-center gap-3 mb-3">
            <div class="w-10 h-10 bg-gray-200 rounded-xl"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 rounded w-24 mb-1"></div>
              <div class="h-3 bg-gray-200 rounded w-32"></div>
            </div>
          </div>
          <div class="h-5 bg-gray-200 rounded w-full mb-2"></div>
          <div class="h-3 bg-gray-200 rounded w-3/4 mb-3"></div>
          <div class="flex items-center gap-2">
            <div class="h-6 bg-gray-200 rounded-full w-20"></div>
            <div class="h-6 bg-gray-200 rounded w-24"></div>
          </div>
        </div>
      </div>
    </ng-container>
  `,
})
export class SkeletonListItemsComponent {
  @Input() count = 4;
  @Input() variant: 'sidebar' | 'notification' | 'card' = 'sidebar';

  get items(): number[] {
    return Array.from({ length: this.count }, (_, i) => i);
  }
}
