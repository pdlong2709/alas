// legal-document.component.ts
import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject, of } from 'rxjs';
import {
  takeUntil,
  map,
  tap,
  catchError,
  debounceTime,
  startWith,
} from 'rxjs/operators';
import { DomSanitizer } from '@angular/platform-browser';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import {
  SkeletonPageHeaderComponent,
  SkeletonFilterBarComponent,
  SkeletonListItemsComponent,
  SkeletonDetailContentComponent,
} from '@shared/components/skeleton';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  FileText,
  Scale,
  Gavel,
  BookOpen,
  Shield,
  AlertCircle,
  Calendar,
  List,
  ChevronDown,
  Mail,
  Phone,
  MapPin,
  Clock,
  CheckCircle,
  Database,
  ChevronRight,
  Zap,
  Search,
  UserCheck,
  Server,
  MessageSquare,
  ExternalLink,
  Key,
  Users2,
  FileBarChart,
  Code,
  Filter,
  GraduationCap,
  TestTube,
  Book,
  History,
  MessageCircle,
  FileOutput,
  Cloud,
  Building,
  FileCode,
  ShieldAlert,
  Lock,
  Eye,
  Users,
  Globe,
  ShieldCheck,
  BarChart,
  Archive,
  Cpu,
  Download,
  Info,
  Hash,
  Link,
  ArrowUp,
  ArrowDown,
  Link2Off,
  Loader2,
  X,
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronUp,
  File,
  FolderTree,
  Layers,
  Network,
  GitBranch,
  GitPullRequest,
  BookMarked,
  Library,
  FileStack,
  Folder,
  FolderOpen,
} from 'lucide-angular';

import {
  LegalDocument,
  DocumentHierarchyResponse,
  DocumentRelationship,
} from '../../../models/legal-document.model';
import {
  loadLegalDocuments,
  loadDocumentHierarchy,
  filterLegalDocument,
} from '../stores/legal-document.action';
import { createBookmark } from '@features/user/bookmark/store/bookmark.action';
import {
  selectLegalDocuments,
  selectLegalDocumentsPage,
  selectLoading,
  selectError,
  selectDocumentHierarchy,
  selectHierarchyLoading,
  selectHierarchyError,
  selectFilterError,
} from '../stores/legal-document.selector';
import { DocumentStatus } from '@shared/enums/document.enum';
import { BookmarkType } from '@shared/enums/bookmark-type.enum';
import { selectAuthUser } from '@features/auth/login/store/auth.selector';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PageInfo, Page } from '@shared/models/api-response.model';

@Component({
  selector: 'app-legal-documents',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    ReactiveFormsModule,
    SkeletonPageHeaderComponent,
    SkeletonFilterBarComponent,
    SkeletonListItemsComponent,
    SkeletonDetailContentComponent,
    PaginationComponent,
  ],
  templateUrl: './legal-document.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        FileText,
        Scale,
        Gavel,
        BookOpen,
        Shield,
        AlertCircle,
        Calendar,
        List,
        ChevronDown,
        Mail,
        Phone,
        MapPin,
        Clock,
        CheckCircle,
        Database,
        ChevronRight,
        Zap,
        Search,
        UserCheck,
        Server,
        MessageSquare,
        ExternalLink,
        Key,
        Users2,
        FileBarChart,
        Code,
        Filter,
        GraduationCap,
        TestTube,
        Book,
        History,
        MessageCircle,
        FileOutput,
        Cloud,
        Building,
        FileCode,
        ShieldAlert,
        Lock,
        Eye,
        Users,
        Globe,
        ShieldCheck,
        BarChart,
        Archive,
        Cpu,
        Download,
        Info,
        Hash,
        Link,
        ArrowUp,
        ArrowDown,
        Link2Off,
        Loader2,
        X,
        AlertTriangle,
        ArrowRight,
        ChevronLeft,
        ChevronUp,
        File,
        FolderTree,
        Layers,
        Network,
        GitBranch,
        GitPullRequest,
        BookMarked,
        Library,
        FileStack,
        Folder,
        FolderOpen,
      }),
    },
  ],
})
export class LegalDocumentsComponent implements OnInit, OnDestroy {
  // Observables từ store
  legalDocuments$!: Observable<LegalDocument[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  documentHierarchy$!: Observable<DocumentHierarchyResponse | null>;
  hierarchyLoading$!: Observable<boolean>;
  hierarchyError$!: Observable<string | null>;
  filterError$!: Observable<string | null>;

  // Pagination
  currentPage: number = 1;
  pageSize: number = 10;
  pageInfo: PageInfo | undefined;
  hasLoadedOnce = false;

  // State local
  selectedDocument: LegalDocument | null = null;
  filteredDocuments: LegalDocument[] = [];
  searchTerm: string = '';
  selectedDocumentType: string = 'all';
  selectedIssuingBody: string = 'all';
  isFilterOpen: boolean = true;
  currentUserId: number | null = null;

  documentTypes = [
    { value: '', label: 'Tất cả loại văn bản' },
    { value: 'LAW', label: 'Luật' },
    { value: 'DECREE', label: 'Nghị định' },
    { value: 'CIRCULAR', label: 'Thông tư' },
  ];

  issuingBodies = [
    { value: '', label: 'Tất cả cơ quan ban hành' },
    { value: 'QUỐC HỘI', label: 'QUỐC HỘI' },
    { value: 'CHÍNH PHỦ', label: 'CHÍNH PHỦ' },
    { value: 'BỘ, NGÀNH', label: 'BỘ, NGÀNH' },
  ];

  // filterform
  filterForm: FormGroup;

  // Tính toán children theo type
  hierarchyChildrenByType$!: Observable<Map<string, DocumentRelationship[]>>;
  totalChildrenCount$!: Observable<number>;

  @ViewChild('documentContent', { static: false }) documentContent!: ElementRef;

  private destroy$ = new Subject<void>();

  constructor(
    private store: Store,
    private sanitizer: DomSanitizer,
    private fb: FormBuilder,
  ) {
    this.legalDocuments$ = this.store.select(selectLegalDocuments);
    this.loading$ = this.store.select(selectLoading);
    this.error$ = this.store.select(selectError);
    this.documentHierarchy$ = this.store.select(selectDocumentHierarchy);
    this.hierarchyLoading$ = this.store.select(selectHierarchyLoading);
    this.hierarchyError$ = this.store.select(selectHierarchyError);
    this.filterError$ = this.store.select(selectFilterError);

    this.store
      .select(selectLegalDocumentsPage)
      .pipe(takeUntil(this.destroy$))
      .subscribe((page) => {
        if (page) {
          this.pageInfo = {
            totalElements: page.totalElements,
            totalPages: page.totalPages,
            size: page.size,
            number: page.number,
            first: page.first,
            last: page.last,
            numberOfElements: page.numberOfElements,
            empty: page.empty,
          };
          this.currentPage = page.number + 1;
        }
      });

    this.filterForm = this.fb.group({
      searchCode: [''],
      searchTitle: [''],
      selectedDocumentType: [''],
      selectedIssuingBody: [''],
    });

    // Tạo derived observables
    this.hierarchyChildrenByType$ = this.documentHierarchy$.pipe(
      map((hierarchy) => {
        const map = new Map<string, DocumentRelationship[]>();
        if (hierarchy?.data?.children) {
          hierarchy.data.children.forEach((child) => {
            const type = child.relationshipType;
            if (!map.has(type)) {
              map.set(type, []);
            }
            map.get(type)!.push(child);
          });
        }
        return map;
      }),
    );

    this.totalChildrenCount$ = this.documentHierarchy$.pipe(
      map((hierarchy) => hierarchy?.data?.children?.length || 0),
    );
  }

  ngOnInit(): void {
    this.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((loading) => {
        if (!loading) {
          this.hasLoadedOnce = true;
        }
      });

    this.store
      .select(selectAuthUser)
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.currentUserId = user?.id || null;
      });

    this.legalDocuments$
      .pipe(takeUntil(this.destroy$))
      .subscribe((documents) => {
        if (documents && documents.length > 0) {
          this.filteredDocuments = [...documents];
          if (!this.selectedDocument) {
            this.selectedDocument = documents[0];
            // Load hierarchy cho document đầu tiên
            this.loadDocumentHierarchy(documents[0].id);
          }
        } else {
          this.filteredDocuments = [];
          this.selectedDocument = null;
        }
      });

    this.filterForm.valueChanges
      .pipe(
        startWith(this.filterForm.value),
        debounceTime(300),
        takeUntil(this.destroy$),
      )
      .subscribe(() => {
        this.currentPage = 1;
        this.dispatchFilter();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDocuments(): void {
    this.dispatchFilter();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.selectedDocument = null;
    this.dispatchFilter();
  }

  private dispatchFilter(): void {
    const payload = {
      documentCode: this.getFormValue('searchCode'),
      documentType: this.getFormValue('selectedDocumentType'),
      effectiveDate: null,
      expiredDate: null,
      issueDate: null,
      issuingBody: this.getFormValue('selectedIssuingBody'),
      documentStatus: DocumentStatus.VALID,
      title: this.getFormValue('searchTitle'),
      page: this.currentPage - 1,
      size: this.pageSize,
    };
    this.store.dispatch(filterLegalDocument({ payload }));
  }

  selectDocument(document: LegalDocument): void {
    this.selectedDocument = document;

    // Load mối quan hệ văn bản khi chọn văn bản mới
    this.loadDocumentHierarchy(document.id);

    setTimeout(() => {
      this.scrollToDocumentContent();
    }, 100);
  }

  loadDocumentHierarchy(documentId: number): void {
    this.store.dispatch(loadDocumentHierarchy({ documentId }));
  }

  scrollToDocumentContent(): void {
    if (this.documentContent && this.documentContent.nativeElement) {
      this.documentContent.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }

  formatDate(date?: string | null): string {
    if (!date || date.includes('9999')) return 'Còn hiệu lực';
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getDocumentTypeIcon(documentType: string): string {
    switch (documentType) {
      case 'LAW':
        return 'scale';
      case 'RESOLUTION':
        return 'gavel';
      case 'DECREE':
        return 'file-text';
      case 'CIRCULAR':
        return 'book-open';
      default:
        return 'file-text';
    }
  }

  getDocumentTypeLabel(documentType: string): string {
    switch (documentType) {
      case 'LAW':
        return 'Luật';
      case 'DECREE':
        return 'Nghị định';
      case 'CIRCULAR':
        return 'Thông tư';
      default:
        return 'Văn bản';
    }
  }

  getDocumentTypeColor(documentType: string): string {
    switch (documentType) {
      case 'LAW':
        return 'bg-gradient-to-br from-indigo-500 to-purple-600';
      case 'RESOLUTION':
        return 'bg-gradient-to-br from-blue-500 to-cyan-600';
      case 'DECREE':
        return 'bg-gradient-to-br from-green-500 to-emerald-600';
      case 'CIRCULAR':
        return 'bg-gradient-to-br from-orange-500 to-amber-600';
      default:
        return 'bg-gradient-to-br from-gray-500 to-gray-600';
    }
  }

  getDocumentTypeBadgeColor(documentType: string): string {
    switch (documentType) {
      case 'LAW':
        return 'bg-indigo-100 text-indigo-800';
      case 'RESOLUTION':
        return 'bg-blue-100 text-blue-800';
      case 'DECREE':
        return 'bg-green-100 text-green-800';
      case 'CIRCULAR':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'VALID':
        return 'bg-green-100 text-green-800';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800';
      case 'DRAFT':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'VALID':
        return 'CÒN HIỆU LỰC';
      case 'EXPIRED':
        return 'HẾT HIỆU LỰC';
      case 'DRAFT':
        return 'DỰ THẢO';
      default:
        return 'KHÔNG XÁC ĐỊNH';
    }
  }

  getRelationshipTypeLabel(relationshipType: string): string {
  switch (relationshipType) {
    case 'Hướng dẫn':
      return 'Hướng dẫn thi hành';
    case 'Sửa đổi':
      return 'Sửa đổi, bổ sung';
    case 'Thay thế':
      return 'Thay thế';
    case 'Bãi bỏ':
      return 'Bãi bỏ';
    case 'Chi tiết hóa':
      return 'Chi tiết hóa';
    default:
      return relationshipType;
  }
}

  getRelationshipIcon(relationshipType: string): string {
    switch (relationshipType) {
      case 'DETAILS':
        return 'file-stack';
      case 'GUIDES':
        return 'book-marked';
      case 'AMENDS':
        return 'edit-3';
      case 'REPLACES':
        return 'refresh-cw';
      case 'IMPLEMENTS':
        return 'play';
      case 'REFERENCES':
        return 'link';
      case 'ABROGATES':
        return 'x';
      case 'SUPPLEMENTS':
        return 'plus-circle';
      default:
        return 'git-branch';
    }
  }

  getRelationshipColor(relationshipType: string): string {
    switch (relationshipType) {
      case 'DETAILS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'GUIDES':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'AMENDS':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'REPLACES':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'IMPLEMENTS':
        return 'bg-cyan-100 text-cyan-800 border-cyan-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  }

  getRelationshipBadgeColor(relationshipType: string): string {
    switch (relationshipType) {
      case 'DETAILS':
        return 'bg-blue-500';
      case 'GUIDES':
        return 'bg-green-500';
      case 'AMENDS':
        return 'bg-yellow-500';
      case 'REPLACES':
        return 'bg-purple-500';
      case 'IMPLEMENTS':
        return 'bg-cyan-500';
      default:
        return 'bg-gray-500';
    }
  }

  // filterDocuments(): void {
  //   this.legalDocuments$
  //     .pipe(takeUntil(this.destroy$))
  //     .subscribe((documents) => {
  //       if (!documents) return;

  //       let filtered = [...documents];

  //       if (this.searchTerm) {
  //         filtered = filtered.filter(
  //           (document) =>
  //             document.title
  //               .toLowerCase()
  //               .includes(this.searchTerm.toLowerCase()) ||
  //             document.documentCode
  //               .toLowerCase()
  //               .includes(this.searchTerm.toLowerCase()) ||
  //             document.issuingBody
  //               .toLowerCase()
  //               .includes(this.searchTerm.toLowerCase()),
  //         );
  //       }

  //       if (this.selectedDocumentType !== 'all') {
  //         filtered = filtered.filter(
  //           (document) => document.documentType === this.selectedDocumentType,
  //         );
  //       }

  //       if (this.selectedIssuingBody !== 'all') {
  //         filtered = filtered.filter((document) => {
  //           if (this.selectedIssuingBody === 'QUỐC HỘI') {
  //             return document.issuingBody.includes('QUỐC HỘI');
  //           } else if (this.selectedIssuingBody === 'CHÍNH PHỦ') {
  //             return document.issuingBody.includes('CHÍNH PHỦ');
  //           } else if (this.selectedIssuingBody === 'BỘ, NGÀNH') {
  //             return (
  //               !document.issuingBody.includes('QUỐC HỘI') &&
  //               !document.issuingBody.includes('CHÍNH PHỦ')
  //             );
  //           }
  //           return true;
  //         });
  //       }

  //       this.filteredDocuments = filtered;
  //       if (
  //         filtered.length > 0 &&
  //         !filtered.some((d) => d.id === this.selectedDocument?.id)
  //       ) {
  //         this.selectedDocument = filtered[0];
  //       }
  //     });
  // }

  toggleFilter(): void {
    this.isFilterOpen = !this.isFilterOpen;
  }

  clearFilters(): void {
    this.filterForm.reset({
      searchCode: '',
      searchTitle: '',
      selectedDocumentType: '',
      selectedIssuingBody: '',
    });
    // this.filterDocuments();
  }

  getFormValue(controlName: string): string | null {
    const control = this.filterForm.get(controlName);
    return control && control.value !== '' ? control.value : null;
  }

  openDocumentSource(url: string): void {
    window.open(url, '_blank');
  }

  saveDocumentBookmark(document: LegalDocument | null): void {
    if (!document || !this.currentUserId) {
      return;
    }

    this.store.dispatch(
      createBookmark({
        payload: {
          userId: this.currentUserId,
          bookmarkType: BookmarkType.LEGAL_DOCUMENT,
          targetId: document.id,
        },
      }),
    );
  }

  getGroupedRelationships(
    relationships: DocumentRelationship[],
  ): { type: string; items: DocumentRelationship[] }[] {
    const groups = new Map<string, DocumentRelationship[]>();

    relationships.forEach((rel) => {
      const type = rel.relationshipType;
      if (!groups.has(type)) {
        groups.set(type, []);
      }
      groups.get(type)!.push(rel);
    });

    // Sắp xếp theo thứ tự ưu tiên hiển thị
    const priority = [
      'Hướng dẫn',
      'Sửa đổi',
      'Thay thế',
      'Bãi bỏ',
      'Chi tiết hóa',
    ];
    const sortedGroups: { type: string; items: DocumentRelationship[] }[] = [];

    priority.forEach((p) => {
      if (groups.has(p)) {
        sortedGroups.push({ type: p, items: groups.get(p)! });
        groups.delete(p);
      }
    });

    // Các loại còn lại
    groups.forEach((items, type) => {
      sortedGroups.push({ type, items });
    });

    return sortedGroups;
  }
}
