import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Skeleton for data tables with configurable columns and rows.
 * Sử dụng cho các bảng dữ liệu, với tùy chọn số cột, số hàng, hiển thị header và tiêu đề bảng.
 * Usage:
 *   <app-skeleton-table [columns]="8" [rows]="5"></app-skeleton-table>
 *   <app-skeleton-table [columns]="6" [rows]="7" [showHeader]="true"></app-skeleton-table>
 */
@Component({
  selector: 'app-skeleton-table',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
      <!-- Table title -->
      <div *ngIf="showTitle" class="p-6 border-b border-gray-100">
        <div class="h-6 bg-gray-200 rounded w-48"></div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-100">
          <thead *ngIf="showHeader" class="bg-gray-50">
            <tr>
              <th *ngFor="let c of colItems" class="px-6 py-4">
                <div class="h-4 bg-gray-200 rounded w-20"></div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            <tr *ngFor="let r of rowItems">
              <td *ngFor="let c of colItems" class="px-6 py-4">
                <div
                  class="h-4 bg-gray-200 rounded"
                  [ngClass]="c === 0 ? 'w-12' : c === 1 ? 'w-24' : 'w-full'"
                ></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class SkeletonTableComponent {
  @Input() columns = 6;
  @Input() rows = 5;
  @Input() showHeader = true;
  @Input() showTitle = true;

  get colItems(): number[] {
    return Array.from({ length: this.columns }, (_, i) => i);
  }

  get rowItems(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }
}
