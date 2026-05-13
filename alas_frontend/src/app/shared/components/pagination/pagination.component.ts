import { CommonModule, NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PageInfo } from '@shared/models/api-response.model';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, LUCIDE_ICONS, LucideAngularModule, LucideIconProvider } from 'lucide-angular';

@Component({
  selector: 'app-pagination',
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
      }),
    },
  ]
})
export class PaginationComponent {
  @Input() shouldShow = false;
  @Input() currentPage = 1;
  @Input() pageSize = 5;
  @Input() totalPages = 1;
  @Input() totalElements = 0;
  @Input() pageInfo: PageInfo | undefined;
  @Input() displayFirstLastButtons: boolean = false;
  @Input() numberOfPages = 5;
  @Input() pageDisplayType: 'all' | 'block-base' | 'sliding-window' = 'all';
  @Input() backgroundColor: string = 'bg-indigo-600';

  @Output() pageChange = new EventEmitter<number>();

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= (this.pageInfo?.totalPages ?? 1); i++) {
      pages.push(i);
    }
    return pages;
  }

  get currentPageBlock(): number[] {
    const currentBlock = Math.ceil(this.currentPage / this.numberOfPages);
    const startPage = (currentBlock - 1) * this.numberOfPages + 1;
    const endPage = Math.min(startPage + this.numberOfPages - 1, this.pageInfo?.totalPages ?? 1);
    const blockPages: number[] = [];
    for (let i = startPage; i <= endPage; i++) {
      blockPages.push(i);
    }

    return blockPages;
  }

  get slidingWindowPages(): number[] {
    const total = this.pageInfo?.totalPages ?? 0;
    if (total == 0) {
      return [];
    }

    let start = Math.max(1, this.currentPage - Math.floor((this.numberOfPages) / 2));
    let end = start + this.numberOfPages - 1;

    if (end > total) {
      end = total;
      start = Math.max(1, end - this.numberOfPages + 1);
    }

    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  get activePagesToDisplay(): number[] {
    switch (this.pageDisplayType) {
      case 'all':
        return this.pageNumbers;
      case 'block-base':
        return this.currentPageBlock;
      case 'sliding-window':
        return this.slidingWindowPages;
      default:
        return [];
    }
  }

  goToPage(page: number) {
    if (page < 1 || page > (this.pageInfo?.totalPages ?? 1) || page === this.currentPage) {
      return;
    }
    this.pageChange.emit(page);
  }
}
