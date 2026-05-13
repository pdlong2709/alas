import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';

import {
  SkeletonPageHeaderComponent,
  SkeletonStatCardsComponent,
  SkeletonFilterBarComponent,
  SkeletonTableComponent,
} from '@shared/components/skeleton';
import {
  selectLegalDocMgmtLoading,
  selectLegalDocMgmtError,
  selectLegalDocMgmtStatistics,
  selectLegalDocMgmtMutating,
  selectLegalDocMgmtMutationError,
  selectLegalDocMgmtMutationSuccess,
  selectLegalDocuments,
  selectLegalDocumentsCurrentPage,
  selectLegalDocumentsPageSize,
  selectLegalDocumentsTotalCount,
  selectLegalDocumentsTotalPages,
} from '../store/legal-document-management.selector';
import * as LegalDocMgmtActions from '../store/legal-document-management.action';
import { FilterLegalDocumentRequest, LegalDocument, StatisticDocumentResponse } from '@features/models/legal-document.model';
import { DocumentType } from '@shared/enums/document.enum';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { ToastService } from '@shared/components/toast/toast.service';
import { LocalStorageEnum } from '@shared/enums/local-storage.enum';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  FileText,
  Search,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Filter,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  ExternalLink,
  MoreVertical,
  RefreshCw,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Shield,
  Database,
  Upload,
} from 'lucide-angular';

@Component({
  selector: 'app-legal-document-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    SkeletonPageHeaderComponent,
    SkeletonStatCardsComponent,
    SkeletonFilterBarComponent,
    SkeletonTableComponent,
    CustomDropdownComponent,
  ],
  templateUrl: './legal-document-management.component.html',
  styleUrl: './legal-document-management.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        FileText,
        Search,
        Plus,
        Edit2,
        Trash2,
        Eye,
        Filter,
        Download,
        ChevronLeft,
        ChevronRight,
        ChevronDown,
        AlertCircle,
        CheckCircle,
        XCircle,
        Clock,
        Calendar,
        ExternalLink,
        MoreVertical,
        RefreshCw,
        ArrowUpDown,
        ArrowUp,
        ArrowDown,
        X,
        Shield,
        Database,
        Upload,
      }),
    },
  ],
})
export class LegalDocumentManagementComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private searchTermChange$ = new Subject<string>();

  loading$!: Observable<boolean>;
  mutating$!: Observable<boolean>;
  error$!: Observable<string | null>;

  documents: LegalDocument[] = [];
  totalCount = 0;
  serverTotalPages = 1;
  currentUserId: number | null = null;
  statistics: StatisticDocumentResponse | null = null;

  // Confirm modal state
  showConfirmModal = false;
  pendingStatusDoc: LegalDocument | null = null;
  waitingStatusMutation = false;
  pendingActionType: 'to-valid' | 'to-invalid' | null = null;

  // Search & Filter
  readonly defaultStatusLabel = 'Tất cả trạng thái';
  readonly defaultDocTypeLabel = 'Tất cả loại';

  searchTerm = '';
  selectedStatus = '';
  selectedStatusLabel = this.defaultStatusLabel;
  selectedDocType = '';
  selectedDocTypeLabel = this.defaultDocTypeLabel;
  sortField = 'issueDate';
  sortDirection: 'asc' | 'desc' = 'desc';

  // Pagination
  currentPage = 1;
  pageSize = 5;

  // Dropdown states
  showFilterDropdown = false;
  activeActionMenu: number | null = null;

  // TODO: Thay thế bằng dữ liệu thật từ API khi có
  documentStatuses = [
    { value: '', label: this.defaultStatusLabel },
    { value: 'VALID', label: 'Còn hiệu lực' },
    { value: 'INVALID', label: 'Không hiệu lực' },
    { value: 'DRAFT', label: 'Bản nháp' },
  ];

  documentTypes = [
    { value: '', label: this.defaultDocTypeLabel },
    { value: DocumentType.LAW, label: 'Luật' },
    { value: DocumentType.DECREE, label: 'Nghị định' },
    { value: DocumentType.CIRCULAR, label: 'Thông tư' },
  ];

  constructor(
    private store: Store,
    private router: Router,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.loading$ = this.store.select(selectLegalDocMgmtLoading);
    this.mutating$ = this.store.select(selectLegalDocMgmtMutating);
    this.error$ = this.store.select(selectLegalDocMgmtError);

    this.store
      .select(selectLegalDocMgmtStatistics)
      .pipe(takeUntil(this.destroy$))
      .subscribe((statistics) => {
        this.statistics = statistics;
      });

    this.store
      .select(selectLegalDocuments)
      .pipe(takeUntil(this.destroy$))
      .subscribe((documents) => {
        this.documents = documents ?? [];
      });

    this.store
      .select(selectLegalDocumentsTotalCount)
      .pipe(takeUntil(this.destroy$))
      .subscribe((totalCount) => {
        this.totalCount = totalCount ?? 0;
      });

    this.store
      .select(selectLegalDocumentsTotalPages)
      .pipe(takeUntil(this.destroy$))
      .subscribe((totalPages) => {
        this.serverTotalPages = Math.max(totalPages ?? 1, 1);
      });

    this.store
      .select(selectLegalDocumentsCurrentPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe((currentPage) => {
        this.currentPage = (currentPage ?? 0) + 1;
      });

    this.store
      .select(selectLegalDocumentsPageSize)
      .pipe(takeUntil(this.destroy$))
      .subscribe((pageSize) => {
        if (pageSize && pageSize > 0) {
          this.pageSize = pageSize;
        }
      });

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        const nextUserId = user?.id ?? null;
        const userIdChanged = nextUserId !== this.currentUserId;

        this.currentUserId = nextUserId;

        if (userIdChanged && nextUserId) {
          this.loadStatistics();
        }
      });

    this.store
      .select(selectLegalDocMgmtMutationSuccess)
      .pipe(takeUntil(this.destroy$))
      .subscribe((isSuccess) => {
        if (!this.waitingStatusMutation || !isSuccess) {
          return;
        }

        const message = this.pendingActionType === 'to-valid'
          ? 'Đã duyệt văn bản thành còn hiệu lực'
          : 'Đã chuyển văn bản sang không hiệu lực';

        this.toastService.success(message);
        this.waitingStatusMutation = false;
        this.pendingActionType = null;
      });

    this.store
      .select(selectLegalDocMgmtMutationError)
      .pipe(takeUntil(this.destroy$))
      .subscribe((mutationError) => {
        if (!this.waitingStatusMutation || !mutationError) {
          return;
        }

        this.toastService.error(mutationError || 'Cập nhật trạng thái thất bại');
        this.waitingStatusMutation = false;
        this.pendingActionType = null;
      });

    this.searchTermChange$
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadDocuments(1);
      });

    this.loadDocuments(1);
    this.loadStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Backend filtering is handled by store/effect; FE only keeps local sort.
  get filteredDocuments(): LegalDocument[] {
    let docs = [...this.documents];

    // Sort
    docs.sort((a, b) => {
      const aVal = (a as any)[this.sortField] || '';
      const bVal = (b as any)[this.sortField] || '';
      const cmp = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
      return this.sortDirection === 'asc' ? cmp : -cmp;
    });

    return docs;
  }

  get paginatedDocuments(): LegalDocument[] {
    return this.filteredDocuments;
  }

  get totalPages(): number {
    return this.serverTotalPages;
  }

  get pageNumbers(): number[] {
    const totalPages = this.totalPages;
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    let start = Math.max(this.currentPage - 2, 1);
    const end = Math.min(start + maxVisiblePages - 1, totalPages);

    if (end - start + 1 < maxVisiblePages) {
      start = Math.max(end - maxVisiblePages + 1, 1);
    }

    const pages: number[] = [];
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  onSearch(value: string): void {
    this.searchTermChange$.next(value ?? '');
  }

  clearSearch(): void {
    this.searchTerm = '';
    this.searchTermChange$.next('');
    this.loadDocuments(1);
  }

  onStatusFilter(selection: { label: string; value: string } | string): void {
    if (typeof selection === 'string') {
      this.selectedStatus = selection;
      this.selectedStatusLabel = this.getStatusLabel(selection) || this.defaultStatusLabel;
      this.loadDocuments(1);
      return;
    }

    this.selectedStatus = selection.value;
    this.selectedStatusLabel = selection.label || this.defaultStatusLabel;
    this.loadDocuments(1);
  }

  onDocTypeFilter(selection: { label: string; value: string } | string): void {
    if (typeof selection === 'string') {
      this.selectedDocType = selection;
      this.selectedDocTypeLabel = this.getDocumentTypeLabel(selection) || this.defaultDocTypeLabel;
      this.loadDocuments(1);
      return;
    }

    this.selectedDocType = selection.value;
    this.selectedDocTypeLabel = selection.label || this.defaultDocTypeLabel;
    this.loadDocuments(1);
  }

  clearFilters(): void {
    this.selectedStatus = '';
    this.selectedDocType = '';
    this.selectedStatusLabel = this.defaultStatusLabel;
    this.selectedDocTypeLabel = this.defaultDocTypeLabel;
    this.searchTerm = '';
    this.loadDocuments(1);
  }

  toggleSort(field: string): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.loadDocuments(page);
    }
  }

  toggleActionMenu(docId: number): void {
    this.activeActionMenu = this.activeActionMenu === docId ? null : docId;
  }

  closeActionMenu(): void {
    this.activeActionMenu = null;
  }

  getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      'VALID': 'Còn hiệu lực',
      'INVALID': 'Không hiệu lực',
      'DRAFT': 'Bản nháp',
    };
    return statusMap[status] || status;
  }

  getStatusClass(status: string): string {
    const classMap: Record<string, string> = {
      'VALID': 'bg-green-50 text-green-700 border-green-200',
      'INVALID': 'bg-red-50 text-red-700 border-red-200',
      'DRAFT': 'bg-gray-50 text-gray-700 border-gray-200',
    };
    return classMap[status] || 'bg-gray-50 text-gray-700 border-gray-200';
  }

  getStatusDotClass(status: string): string {
    const classMap: Record<string, string> = {
      'VALID': 'bg-green-500',
      'INVALID': 'bg-red-500',
      'DRAFT': 'bg-gray-500',
    };
    return classMap[status] || 'bg-gray-500';
  }

  getDocumentTypeLabel(type: string): string {
    const documentTypeMap: Record<string, string> = {
      [DocumentType.LAW]: 'Luật',
      [DocumentType.DECREE]: 'Nghị định',
      [DocumentType.CIRCULAR]: 'Thông tư',
    };

    return documentTypeMap[type] || type;
  }

  viewDocument(doc: LegalDocument): void {
    this.router.navigate(['/admin/legal-document', doc.id], {
      queryParams: { mode: 'view' },
    });
  }

  editDocument(doc: LegalDocument): void {
    if (!this.isDocumentEditable(doc.documentStatus)) {
      this.toastService.warning('Chỉ văn bản ở trạng thái bản nháp mới được chỉnh sửa.');
      return;
    }

    this.router.navigate(['/admin/legal-document', doc.id], {
      queryParams: { mode: 'edit' },
    });
  }

  isDocumentEditable(status: string): boolean {
    return (status || '').toUpperCase() === 'DRAFT';
  }

  toggleDocumentValidity(doc: LegalDocument): void {
    if (!this.canToggleDocumentValidity(doc.documentStatus)) {
      return;
    }

    this.pendingStatusDoc = doc;
    this.showConfirmModal = true;
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;
    this.pendingStatusDoc = null;
  }

  confirmToggleDocumentValidity(): void {
    if (!this.pendingStatusDoc) {
      return;
    }

    const effectiveUserId = this.getEffectiveUserId();
    if (!effectiveUserId) {
      this.toastService.error('Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.');
      return;
    }

    const targetDoc = this.pendingStatusDoc;
    this.pendingActionType = targetDoc.documentStatus === 'DRAFT' ? 'to-valid' : 'to-invalid';
    this.waitingStatusMutation = true;
    this.showConfirmModal = false;
    this.pendingStatusDoc = null;

    this.store.dispatch(
      LegalDocMgmtActions.validDocument({
        payload: {
          documentId: targetDoc.id,
          userId: effectiveUserId,
        },
        filterPayload: this.buildFilterPayload(this.currentPage),
      })
    );
  }

  private getEffectiveUserId(): number | null {
    if (this.currentUserId) {
      return this.currentUserId;
    }

    const token = localStorage.getItem(LocalStorageEnum.ACCESS_TOKEN);
    if (!token) {
      return null;
    }

    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) {
        return null;
      }

      const base64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
      const paddedBase64 = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
      const decoded = JSON.parse(atob(paddedBase64));

      const candidate = decoded?.userId ?? decoded?.id ?? decoded?.sub;
      const parsed = Number(candidate);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  canToggleDocumentValidity(status: string): boolean {
    return status === 'DRAFT' || status === 'VALID';
  }

  getValidityActionIcon(status: string): string {
    return status === 'DRAFT' ? 'check-circle' : 'trash-2';
  }

  getValidityActionTitle(status: string): string {
    return status === 'DRAFT' ? 'Duyệt thành còn hiệu lực' : 'Chuyển sang không hiệu lực';
  }

  getValidityActionClass(status: string): string {
    return status === 'DRAFT'
      ? 'p-1.5 rounded-lg text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors duration-150'
      : 'p-1.5 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 transition-colors duration-150';
  }

  refreshDocuments(): void {
    this.loadDocuments(this.currentPage);
    this.loadStatistics();
  }

  get totalDocumentStatistics(): number {
    return this.statistics?.total ?? this.totalCount;
  }

  get validDocumentStatistics(): number {
    return this.statistics?.validDocument ?? this.getDocCountByStatus('VALID');
  }

  get invalidDocumentStatistics(): number {
    return this.statistics?.inValidDocument ?? this.getDocCountByStatus('INVALID');
  }

  get draftDocumentStatistics(): number {
    return this.statistics?.draftDocument ?? this.getDocCountByStatus('DRAFT');
  }

  private getDocCountByStatus(status: string): number {
    return this.documents.filter(doc => (doc.documentStatus || '').toUpperCase() === status.toUpperCase()).length;
  }

  private loadDocuments(page: number): void {
    this.store.dispatch(
      LegalDocMgmtActions.filterLegalDocuments({
        payload: this.buildFilterPayload(page),
      })
    );
  }

  private loadStatistics(): void {
    const effectiveUserId = this.getEffectiveUserId();
    if (!effectiveUserId) {
      return;
    }

    this.store.dispatch(
      LegalDocMgmtActions.loadStatisticDocument({
        payload: {
          userId: effectiveUserId,
        },
      })
    );
  }

  private buildFilterPayload(page: number): FilterLegalDocumentRequest {
    const keyword = this.searchTerm.trim() || null;

    return {
      documentCode: null,
      documentType: this.selectedDocType || null,
      effectiveDate: null,
      expiredDate: null,
      issueDate: null,
      issuingBody: null,
      documentStatus: (this.selectedStatus || null) as FilterLegalDocumentRequest['documentStatus'],
      title: keyword,
      page: page - 1,
      size: this.pageSize,
    };
  }

  createDocument(){
    this.router.navigate(['/admin/create-legal-document']);
  }
}
