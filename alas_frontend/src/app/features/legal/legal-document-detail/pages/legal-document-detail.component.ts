import {
  Component,
  OnInit,
  OnDestroy,
  HostListener,
  Inject,
  PLATFORM_ID,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  computed,
  inject,
  effect,
  AfterViewInit,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subject, forkJoin, of } from 'rxjs';
import { takeUntil, catchError, finalize } from 'rxjs/operators';
import { FormsModule } from '@angular/forms';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import {
  SkeletonPageHeaderComponent,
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
  Home,
  ChevronUp,
  Copy,
  Printer,
  Bookmark,
  Share2,
  EyeOff,
  FileSearch,
  Layers,
  Menu,
  Maximize2,
  Minimize2,
  ArrowUp,
  BookmarkCheck,
  CalendarDays,
  Building2,
  ScrollText,
  FileCheck,
  Scale3d,
  RefreshCw,
  Bell,
  ArrowRightCircle,
  BellRing,
  ChevronLeft,
  Eye as EyeIcon,
  Check,
  X,
  AlertTriangle,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-angular';

import { DocumentInfo } from '@features/models/legal-document-detail.model';
import { loadLegalDocumentDetail } from '../stores/legal-document-detail.action';
import {
  selectLegalDocumentDetail,
  selectLoading,
  selectError,
} from '../stores/legal-document-detail.selector';
import { DomSanitizer, Meta, Title } from '@angular/platform-browser';
import { slugify } from '@shared/utils/slugify.util';
import { environment } from '@env/environment';
import { DocumentRelationshipService } from '@features/admin/services/document-relationship.service';

interface SearchResult {
  id: number;
  type: string;
  typeLabel: string;
  location: string;
  elementId: string;
  context: string;
  articleId: number;
  clauseNumber: string | null;
  originalText: string;
}

interface ChapterData {
  unit: {
    id: number;
    name: string;
    title: string;
    content: string | null;
    chapterNumber: number | null;
  };
  relations: any[];
}

interface SectionData {
  unit: {
    id: number;
    name: string;
    title: string;
    content: string | null;
    sectionNumber: number | null;
  };
  relations: any[];
}

interface ArticleData {
  unit: {
    id: number;
    name: string;
    title: string;
    content: string;
    articleNumber: number;
  };
  relations: any[];
}

interface ClauseData {
  unit: {
    id: number;
    name: string;
    title: string;
    content: string;
    clauseNumber: string;
  };
  relations: any[];
}

interface DocumentFromAPI {
  id: number;
  documentCode: string;
  documentType: string;
  title: string;
  issuingBody: string;
  issueDate: string;
  effectiveDate: string;
  expireDate: string | null;
  gazetteNumber: string | null;
  documentStatus: string;
  sourceUrl: string | null;
  chapters: any[] | null;
}

interface RelationshipsData {
  document: DocumentFromAPI;
  chapters: ChapterData[];
  sections: SectionData[];
  articles: ArticleData[];
  clauses: ClauseData[];
}

interface GroupedRelationship {
  documentName: string;
  relations: Array<{
    type: string;
    targetUnit: string;
    effectiveDate: string;
  }>;
}

@Component({
  selector: 'app-legal-document-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    SkeletonPageHeaderComponent,
    SkeletonDetailContentComponent,
  ],
  templateUrl: './legal-document-detail.component.html',
  styleUrls: ['./legal-document-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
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
        Eye: EyeIcon,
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
        Home,
        ChevronUp,
        Copy,
        Printer,
        Bookmark,
        Share2,
        EyeOff,
        FileSearch,
        Layers,
        Menu,
        Maximize2,
        Minimize2,
        ArrowUp,
        BookmarkCheck,
        CalendarDays,
        Building2,
        ScrollText,
        FileCheck,
        Scale3d,
        RefreshCw,
        Bell,
        ArrowRightCircle,
        BellRing,
        ChevronLeft,
        Check,
        X,
        AlertTriangle,
        PanelLeftClose,
        PanelLeftOpen,
      }),
    },
  ],
})
export class LegalDocumentDetailComponent
  implements OnInit, OnDestroy, AfterViewInit
{
  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private sanitizer = inject(DomSanitizer);
  private meta = inject(Meta);
  private title = inject(Title);
  private relationshipService = inject(DocumentRelationshipService);

  documentDetail = toSignal(this.store.select(selectLegalDocumentDetail), {
    initialValue: null as DocumentInfo | null,
  });
  loading = toSignal(this.store.select(selectLoading), { initialValue: false });
  error = toSignal(this.store.select(selectError), {
    initialValue: null as string | null,
  });

  isLoadingRelationships = false;
  isLoadingComplete = false;

  totalSections = computed(() => {
    const doc = this.documentDetail();
    if (!doc?.chapters) return 0;
    return doc.chapters.reduce(
      (total, ch) => total + (ch.sections?.length || 0),
      0,
    );
  });

  totalArticles = computed(() => {
    const doc = this.documentDetail();
    if (!doc?.chapters) return 0;
    return doc.chapters.reduce(
      (total, ch) => total + this._countArticles(ch),
      0,
    );
  });

  totalClauses = computed(() => {
    const doc = this.documentDetail();
    if (!doc?.chapters) return 0;
    let total = 0;
    doc.chapters.forEach((ch) =>
      ch.sections?.forEach((s) =>
        s.articles?.forEach((a) => (total += a.clauses?.length || 0)),
      ),
    );
    return total;
  });

  organizedClausesMap = computed(() => {
    const doc = this.documentDetail();
    const map = new Map<number, any[]>();
    if (!doc?.chapters) return map;
    doc.chapters.forEach((ch) =>
      ch.sections?.forEach((s) =>
        s.articles?.forEach((a) => {
          if (a.clauses?.length) {
            map.set(a.id, this.organizeClauses(a.clauses));
          }
        }),
      ),
    );
    return map;
  });

  chapterArticlesCountMap = computed(() => {
    const doc = this.documentDetail();
    const map = new Map<number, number>();
    if (!doc?.chapters) return map;
    doc.chapters.forEach((ch) => map.set(ch.id, this._countArticles(ch)));
    return map;
  });

  validSectionsMap = computed(() => {
    const doc = this.documentDetail();
    const map = new Map<number, any[]>();
    if (!doc?.chapters) return map;
    doc.chapters.forEach((ch) => {
      const valid =
        ch.sections?.filter(
          (s) => s.sectionNumber != null && s.sectionNumber !== 0,
        ) ?? [];
      map.set(ch.id, valid);
    });
    return map;
  });

  validChapters = computed(() => {
    const doc = this.documentDetail();
    if (!doc?.chapters) return [];
    return doc.chapters.filter((ch) => ch.chapterNumber != null);
  });

  orphanArticles = computed(() => {
    const doc = this.documentDetail();
    if (!doc?.chapters) return [];
    const nullChapter = doc.chapters.find((ch) => ch.chapterNumber == null);
    if (nullChapter?.sections) {
      const articles: any[] = [];
      nullChapter.sections.forEach((section) => {
        if (section.articles) {
          articles.push(...section.articles);
        }
      });
      return articles;
    }
    return [];
  });

  hasValidChapters = computed(() => {
    return this.validChapters().length > 0;
  });

  hasOrphanArticles = computed(() => {
    return this.orphanArticles().length > 0;
  });

  effectiveStatus = computed(() => {
    const doc = this.documentDetail();
    if (!doc) return { label: '', color: 'bg-gray-100' };
    const now = new Date();
    const effectiveDate = new Date(doc.effectiveDate);
    const expireDate = doc.expireDate ? new Date(doc.expireDate) : null;
    if (now < effectiveDate) {
      return {
        label: 'CHƯA CÓ HIỆU LỰC',
        color: 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white',
      };
    } else if (expireDate && now > expireDate) {
      return {
        label: 'HẾT HIỆU LỰC',
        color: 'bg-gradient-to-r from-red-500 to-rose-600 text-white',
      };
    }
    return {
      label: 'ĐANG CÓ HIỆU LỰC',
      color: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white',
    };
  });

  private collapsedChapters: Set<number> = new Set();
  private destroyed$ = new Subject<void>();
  private scrollTicking = false;

  bookmarked = false;
  fontSize = 16;
  showBackToTop = false;
  sidebarCollapsed = false;
  mobileSidebarOpen = false;
  activeChapterIndex = 0;
  currentYear = new Date().getFullYear();

  isSearchExpanded = false;
  searchQuery = '';
  searchResults: SearchResult[] = [];
  currentResultIndex = -1;
  private searchTimeout: any;

  private relationshipsMap = new Map<string, any[]>();
  private articleClauseRelationsMap = new Map<number, any[]>();

  isLawDocument = false;

  relationshipsData: RelationshipsData | null = null;

  toasts: {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info' | 'warning';
    leaving: boolean;
  }[] = [];
  private toastCounter = 0;

  trackByChapterId = (_: number, ch: any) => ch.id;
  trackBySectionId = (_: number, s: any) => s.id;
  trackByArticleId = (_: number, a: any) => a.id;
  trackByClauseNumber = (_: number, item: any) => item.clauseNumber;
  trackByPoint = (_: number, p: any) => p.clauseNumber;

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    effect(() => {
      const doc = this.documentDetail();
      if (doc?.chapters?.length) {
        const firstValidChapter = doc.chapters.find(
          (ch) => ch.chapterNumber != null,
        );
        if (firstValidChapter) {
          this.collapsedChapters.delete(firstValidChapter.id);
          const index = doc.chapters.findIndex(
            (ch) => ch.id === firstValidChapter.id,
          );
          if (index !== -1) {
            this.activeChapterIndex = index;
          }
        }
        this.checkAndLoadRelationships();
      }
    });

    effect(() => {
      const doc = this.documentDetail();
      if (!doc) return;
      this.title.setTitle(doc.title);
      this.meta.updateTag({
        name: 'description',
        content: doc.title,
      });
      this.meta.updateTag({
        tagName: 'link',
        rel: 'canonical',
        href: `${environment.baseUrl}/legalDocumentDetail/${doc.id}-${slugify(doc.title)}`,
      });
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.restoreUserPreferences();
    }
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.setupTooltipSystem();
    }
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
    if (isPlatformBrowser(this.platformId)) {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
    }
  }

  @HostListener('window:scroll', [])
  onScroll(): void {
    if (!this.scrollTicking) {
      this.scrollTicking = true;
      requestAnimationFrame(() => {
        this.showBackToTop = window.scrollY > 500;
        this.scrollTicking = false;
      });
    }
  }

  @HostListener('window:resize', [])
  onResize(): void {
    if (isPlatformBrowser(this.platformId)) {
      if (window.innerWidth >= 768) {
        this.mobileSidebarOpen = false;
      }
    }
  }

  loadDocumentDetail(id?: number): void {
    const documentId = id || this.route.snapshot.params['id'];
    if (documentId) {
      this.isLoadingComplete = false;
      this.store.dispatch(loadLegalDocumentDetail({ id: Number(documentId) }));
    }
  }

  private setupTooltipSystem(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    setTimeout(() => {
      let tooltipEl = document.querySelector('.custom-tooltip') as HTMLElement;
      if (!tooltipEl) {
        tooltipEl = document.createElement('div');
        tooltipEl.className = 'custom-tooltip';
        tooltipEl.style.cssText = `
        position: fixed; z-index: 999999;
        background: #1e1b4b; color: white;
        padding: 12px 16px; border-radius: 12px;
        border: 1px solid #8b5cf6;
        max-width: 280px; font-size: 13px;
        visibility: hidden; opacity: 0;
        transition: 0.2s; pointer-events: none;
      `;
        document.body.appendChild(tooltipEl);
      }

      let hideTimeout: any;
      let isMobile = window.innerWidth <= 768;

      const show = (target: HTMLElement, text: string) => {
        if (hideTimeout) clearTimeout(hideTimeout);
        tooltipEl.innerHTML = this.formatTooltipHTML(text);

        const rect = target.getBoundingClientRect();
        tooltipEl.style.visibility = 'visible';
        tooltipEl.style.opacity = '1';

        if (isMobile) {
          tooltipEl.style.top = `${rect.top - 60}px`;
          tooltipEl.style.left = `${rect.left + rect.width / 2 - 140}px`;
        } else {
          tooltipEl.style.top = `${rect.top - 80}px`;
          tooltipEl.style.left = `${rect.left + rect.width / 2 - 140}px`;
        }
      };

      const hide = () => {
        if (hideTimeout) clearTimeout(hideTimeout);
        hideTimeout = setTimeout(() => {
          tooltipEl.style.visibility = 'hidden';
          tooltipEl.style.opacity = '0';
        }, 200);
      };

      const handleClick = (e: Event) => {
        if (!isMobile) return;

        let el = e.target as HTMLElement;
        while (el && !el.classList?.contains('has-relationship')) {
          el = el.parentElement as HTMLElement;
        }

        if (el) {
          e.stopPropagation();
          const text = el.getAttribute('data-tooltip');
          if (text && text !== 'null') {
            if (tooltipEl.style.visibility === 'visible') {
              hide();
            } else {
              show(el, text);
            }
          }
        } else {
          hide();
        }
      };

      const handleMouseEnter = (e: Event) => {
        if (isMobile) return;
        let el = e.target as HTMLElement;
        while (el && !el.classList?.contains('has-relationship')) {
          el = el.parentElement as HTMLElement;
        }
        if (el) {
          const text = el.getAttribute('data-tooltip');
          if (text && text !== 'null') show(el, text);
        }
      };

      const handleMouseLeave = () => {
        if (!isMobile) hide();
      };

      document.body.addEventListener('click', handleClick, true);
      document.body.addEventListener('mouseenter', handleMouseEnter, true);
      document.body.addEventListener('mouseleave', handleMouseLeave, true);

      this.destroyed$.subscribe(() => {
        document.body.removeEventListener('click', handleClick, true);
        document.body.removeEventListener('mouseenter', handleMouseEnter, true);
        document.body.removeEventListener('mouseleave', handleMouseLeave, true);
      });
    }, 100);
  }

  private formatTooltipHTML(tooltipText: string): string {
    if (!tooltipText) return '';

    if (!tooltipText.includes('\n')) {
      return `<div class="tooltip-content">${this.escapeHtml(tooltipText)}</div>`;
    }

    const lines = tooltipText.split('\n').filter((l) => l.trim());
    if (lines.length === 0) return '';

    let html = '<div class="tooltip-content">';
    html += '<div class="tooltip-header">';
    html += '<span class="tooltip-icon">🔗</span>';
    html += '<span class="tooltip-title">VĂN BẢN LIÊN QUAN</span>';
    html += '</div>';
    html += '<div class="tooltip-body">';

    lines.forEach((line) => {
      html += `<div class="relation-line">${this.escapeHtml(line)}</div>`;
    });

    html += '</div></div>';
    return html;
  }

  private escapeHtml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private checkAndLoadRelationships(): void {
    const doc = this.documentDetail();
    if (doc) {
      this.isLawDocument = doc.documentType === 'LAW';
      if (this.isLawDocument) {
        this.loadUnitRelationships();
      } else {
        this.markLoadingComplete();
      }
    }
  }

  private markLoadingComplete(): void {
    setTimeout(() => {
      this.isLoadingComplete = true;
      this.cdr.markForCheck();
    }, 100);
  }

  private loadUnitRelationships(): void {
    const doc = this.documentDetail();
    if (!doc) {
      this.markLoadingComplete();
      return;
    }

    this.isLoadingRelationships = true;
    this.cdr.markForCheck();

    this.relationshipService
      .getUnitRelationships(doc.id)
      .pipe(
        catchError((err) => {
          return of(null);
        }),
        finalize(() => {
          this.isLoadingRelationships = false;
          this.markLoadingComplete();
          this.cdr.markForCheck();
        }),
      )
      .subscribe({
        next: (response: any) => {
          if (response?.status === 'SUCCESS' && response.data) {
            this.relationshipsData = response.data;
            this.processUnitRelationships(response.data);
          }
        },
        error: (err) => {},
      });
  }

  private processUnitRelationships(data: RelationshipsData): void {
    this.relationshipsMap.clear();
    this.articleClauseRelationsMap.clear();

    // Build lookup từ API clause unit ID → relations
    // (API trả về clause.unit.id là ID thực của clause trong DB)
    const clauseRelMapById = new Map<number, any[]>();
    if (data.clauses?.length > 0) {
      data.clauses.forEach((clause: ClauseData) => {
        if (clause.relations?.length > 0) {
          clauseRelMapById.set(clause.unit.id, clause.relations);
        }
      });
    }

    // Xử lý article-level relations (chỉ highlight article khi CHÍNH article có relation)
    if (data.articles?.length > 0) {
      data.articles.forEach((article: ArticleData) => {
        if (article.relations?.length > 0) {
          const key = `article-${article.unit.id}`;
          this.relationshipsMap.set(key, article.relations);
        }
      });
    }

    // Xử lý clause-level relations: duyệt document tree để map clause.id
    const doc = this.documentDetail();
    if (doc?.chapters) {
      for (const chapter of doc.chapters) {
        for (const section of chapter.sections || []) {
          for (const article of section.articles || []) {
            for (const clause of article.clauses || []) {
              if (clauseRelMapById.has(clause.id)) {
                const rels = clauseRelMapById.get(clause.id)!;

                // Map clause cụ thể: key = clause-{articleId}-{clauseNumber}
                const clauseKey = `clause-${article.id}-${clause.clauseNumber}`;
                this.relationshipsMap.set(clauseKey, rels);

                // Gộp vào articleClauseRelationsMap để dùng khi cần
                const existing =
                  this.articleClauseRelationsMap.get(article.id) || [];
                this.articleClauseRelationsMap.set(article.id, [
                  ...existing,
                  ...rels,
                ]);
              }
            }
          }
        }
      }
    }

    this.cdr.markForCheck();
  }

  hasComponentRelationship(articleId: number, clauseNumber?: string): boolean {
    if (!this.isLawDocument) return false;

    if (clauseNumber) {
      const key = `clause-${articleId}-${clauseNumber}`;
      return this.relationshipsMap.has(key);
    } else {
      const key = `article-${articleId}`;
      return this.relationshipsMap.has(key);
    }
  }

  hasPointRelationship(articleId: number, clauseNumber: string): boolean {
    return this.hasComponentRelationship(articleId, clauseNumber);
  }

  hasRelationship(articleId: number): boolean {
    if (!this.isLawDocument) return false;
    return this.relationshipsMap.has(`article-${articleId}`);
  }

  articleHasClauseRelations(articleId: number): boolean {
    if (!this.isLawDocument) return false;
    return this.articleClauseRelationsMap.has(articleId);
  }

  getRelationshipTooltip(articleId: number, clauseNumber?: string): string {
    if (!this.isLawDocument) return '';

    if (clauseNumber) {
      // Tooltip cho clause cụ thể: chỉ lấy relations của clause đó
      const rels =
        this.relationshipsMap.get(`clause-${articleId}-${clauseNumber}`) || [];
      return this.buildTooltipText(rels);
    } else {
      // Tooltip cho article: chỉ lấy article-level relations (KHÔNG gộp clause)
      const rels = this.relationshipsMap.get(`article-${articleId}`) || [];
      return this.buildTooltipText(rels);
    }
  }

  private buildTooltipText(relations: any[]): string {
    if (!relations.length) return '';

    // Group theo relationType + targetDocument
    const grouped = new Map<
      string,
      {
        documentCode: string;
        relationType: string;
        targetUnits: string[]; // array để giữ thứ tự, tránh trùng
        effectiveDate: string;
      }
    >();

    relations.forEach((rel: any) => {
      const docCode = rel.targetDocument || 'Văn bản liên quan';
      const targetUnit = rel.targetUnit?.trim() || '';
      const groupKey = `${rel.relationType || ''}__${docCode}`;

      if (!grouped.has(groupKey)) {
        grouped.set(groupKey, {
          documentCode: docCode,
          relationType: rel.relationType,
          targetUnits: [],
          effectiveDate: rel.effectiveDate
            ? this.formatDateForTooltip(rel.effectiveDate)
            : '',
        });
      }

      const group = grouped.get(groupKey)!;
      // Chỉ thêm nếu chưa có (tránh trùng)
      if (targetUnit && !group.targetUnits.includes(targetUnit)) {
        group.targetUnits.push(targetUnit);
      }
    });

    const tooltipLines: string[] = [];

    grouped.forEach((group) => {
      const relationVerb = this.getRelationTypeLabel(group.relationType);
      const formattedDocName = this.formatDocumentCodeForTooltip(
        group.documentCode,
      );
      const unitsText = group.targetUnits.join(', ');
      let line = `${relationVerb} ${unitsText} ${formattedDocName}`;
      if (group.effectiveDate) {
        line += ` (hiệu lực từ ${group.effectiveDate})`;
      }
      tooltipLines.push(line);
    });

    return tooltipLines.join('\n');
  }

  getPointRelationshipTooltip(articleId: number, clauseNumber: string): string {
    return this.getRelationshipTooltip(articleId, clauseNumber);
  }

  private getRelationTypeLabel(relationType: string): string {
    const normalized = relationType?.trim()?.toLowerCase() || '';

    const labels: Record<string, string> = {
      'hướng dẫn': 'Được hướng dẫn bởi',
      'sửa đổi': 'Được sửa đổi bởi',
      'bổ sung': 'Được bổ sung bởi',
      'thay thế': 'Được thay thế bởi',
      'bãi bỏ': 'Được bãi bỏ bởi',
      'dẫn chiếu': 'Được dẫn chiếu bởi',
    };

    for (const [key, value] of Object.entries(labels)) {
      if (normalized.includes(key)) {
        return value;
      }
    }

    return relationType
      ? relationType.charAt(0).toUpperCase() +
          relationType.slice(1).toLowerCase()
      : '';
  }

  private formatDocumentCodeForTooltip(documentCode: string): string {
    if (!documentCode) return '';

    if (documentCode.includes('NĐ-CP') || documentCode.includes('ND-CP')) {
      const parts = documentCode.split('/');
      const number = parts[0];
      return `Nghị định ${number} NĐ/CP`;
    }

    if (documentCode.includes('TT-')) {
      const parts = documentCode.split('/');
      const number = parts[0];
      const rest = documentCode.substring(documentCode.indexOf('TT-'));
      return `Thông tư ${number} ${rest}`;
    }

    if (documentCode.includes('QH')) {
      return `Luật ${documentCode}`;
    }

    return documentCode;
  }

  private formatDateForTooltip(dateStr: string): string {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch (e) {
      return dateStr;
    }
  }

  toggleSearchToolbar(): void {
    this.isSearchExpanded = !this.isSearchExpanded;
    if (this.isSearchExpanded) {
      setTimeout(() => {
        const input = document.querySelector(
          '.search-toolbar input',
        ) as HTMLInputElement;
        input?.focus();
      }, 100);
    } else {
      this.clearSearch();
    }
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
    if (this.mobileSidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
  }

  onSearchInput(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      if (!this.searchQuery.trim()) {
        this.clearSearch();
      } else {
        this.performSearch();
      }
    }, 300);
  }

  private performSearch(): void {
    this.clearHighlights();
    this.searchResults = [];
    this.currentResultIndex = -1;

    const query = this.searchQuery.toLowerCase().trim();
    if (!query) return;

    const doc = this.documentDetail();
    if (!doc) return;

    let resultId = 0;

    doc.chapters.forEach((chapter) => {
      chapter.sections?.forEach((section) => {
        section.articles?.forEach((article) => {
          if (article.title?.toLowerCase().includes(query)) {
            this.searchResults.push({
              id: resultId++,
              type: 'article',
              typeLabel: 'Điều',
              location: `Điều ${article.articleNumber}: ${article.title.substring(0, 50)}`,
              elementId: `article-${article.id}`,
              context: this.getHighlightContext(article.title, query),
              articleId: article.id,
              clauseNumber: null,
              originalText: article.title,
            });
          }

          if (article.content?.toLowerCase().includes(query)) {
            this.searchResults.push({
              id: resultId++,
              type: 'article-content',
              typeLabel: 'Nội dung điều',
              location: `Điều ${article.articleNumber}`,
              elementId: `article-${article.id}`,
              context: this.getHighlightContext(article.content, query),
              articleId: article.id,
              clauseNumber: null,
              originalText: article.content,
            });
          }

          article.clauses?.forEach((clause) => {
            if (clause.content?.toLowerCase().includes(query)) {
              this.searchResults.push({
                id: resultId++,
                type: 'clause',
                typeLabel: 'Khoản',
                location: `Điều ${article.articleNumber}, Khoản ${clause.clauseNumber}`,
                elementId: `article-${article.id}`,
                context: this.getHighlightContext(clause.content, query),
                articleId: article.id,
                clauseNumber: clause.clauseNumber,
                originalText: clause.content,
              });
            }
          });
        });
      });
    });

    if (this.searchResults.length > 0) {
      this.currentResultIndex = 0;
      this.highlightAllResults();
      this.scrollToCurrentResult();
    }
    this.cdr.markForCheck();
  }

  private getHighlightContext(
    text: string,
    query: string,
    contextLength: number = 120,
  ): string {
    if (!text) return '';
    const lowerText = text.toLowerCase();
    const index = lowerText.indexOf(query);
    if (index === -1)
      return (
        text.substring(0, contextLength) +
        (text.length > contextLength ? '...' : '')
      );

    let start = Math.max(0, index - contextLength / 2);
    let end = Math.min(text.length, index + query.length + contextLength / 2);

    let context = text.substring(start, end);
    if (start > 0) context = '...' + context;
    if (end < text.length) context = context + '...';

    return context;
  }

  highlightText(text: string): string {
    if (!this.searchQuery || !text) return text;
    const regex = new RegExp(`(${this.escapeRegex(this.searchQuery)})`, 'gi');
    return text.replace(regex, `<mark class="search-highlight">$1</mark>`);
  }

  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private highlightAllResults(): void {
    this.clearHighlights();
    const query = this.searchQuery.toLowerCase();

    this.searchResults.forEach((result, idx) => {
      const element = document.getElementById(result.elementId);
      if (element) {
        this.highlightTextInElement(
          element,
          query,
          idx === this.currentResultIndex,
        );
      }
    });
  }

  private highlightTextInElement(
    element: HTMLElement,
    query: string,
    isCurrent: boolean,
  ): void {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        if (node.parentElement?.closest('.search-highlight')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const textNodes: Text[] = [];
    while (walker.nextNode()) {
      textNodes.push(walker.currentNode as Text);
    }

    const regex = new RegExp(`(${this.escapeRegex(query)})`, 'gi');
    textNodes.forEach((textNode) => {
      const originalText = textNode.textContent || '';
      if (regex.test(originalText)) {
        const span = document.createElement('span');
        span.innerHTML = originalText.replace(regex, (match) => {
          return `<mark class="search-highlight ${isCurrent ? 'current' : ''}">${match}</mark>`;
        });
        textNode.parentNode?.replaceChild(span, textNode);
      }
    });
  }

  scrollToResult(result: SearchResult, index: number): void {
    this.currentResultIndex = index;
    this.highlightAllResults();
    this.scrollToCurrentResult();
  }

  private scrollToCurrentResult(): void {
    const result = this.searchResults[this.currentResultIndex];
    if (!result) return;

    const element = document.getElementById(result.elementId);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });

      element.classList.add('current-search-result');
      setTimeout(() => {
        element.classList.remove('current-search-result');
      }, 2000);
    }
  }

  searchNext(): void {
    if (this.searchResults.length === 0) return;
    this.currentResultIndex =
      (this.currentResultIndex + 1) % this.searchResults.length;
    this.highlightAllResults();
    this.scrollToCurrentResult();
  }

  searchPrevious(): void {
    if (this.searchResults.length === 0) return;
    this.currentResultIndex =
      (this.currentResultIndex - 1 + this.searchResults.length) %
      this.searchResults.length;
    this.highlightAllResults();
    this.scrollToCurrentResult();
  }

  private clearHighlights(): void {
    document.querySelectorAll('.search-highlight').forEach((el) => {
      const parent = el.parentNode;
      if (parent) {
        const text = el.textContent || '';
        const textNode = document.createTextNode(text);
        parent.replaceChild(textNode, el);
        parent.normalize();
      }
    });
    document.querySelectorAll('.current-search-result').forEach((el) => {
      el.classList.remove('current-search-result');
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.currentResultIndex = -1;
    this.clearHighlights();
    this.cdr.markForCheck();
  }

  formatDate(date?: string | null): string {
    if (!date || date.includes('9999')) return 'Còn hiệu lực';
    const dateObj = new Date(date);
    if (date === '9999-12-31') return 'Không giới hạn';
    return dateObj.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  getDocumentTypeIcon(documentType: string): string {
    const iconMap: { [key: string]: string } = {
      LAW: 'scale-3d',
      DECREE: 'file-check',
      CIRCULAR: 'scroll-text',
      ORDINANCE: 'scale',
      DECISION: 'file-text',
      NOTIFICATION: 'bell',
      DIRECTIVE: 'arrow-right-circle',
    };
    return iconMap[documentType] || 'file-text';
  }

  getDocumentTypeLabel(documentType: string): string {
    const labelMap: { [key: string]: string } = {
      LAW: 'LUẬT',
      DECREE: 'NGHỊ ĐỊNH',
      CIRCULAR: 'THÔNG TƯ',
      ORDINANCE: 'PHÁP LỆNH',
      DECISION: 'QUYẾT ĐỊNH',
      NOTIFICATION: 'THÔNG BÁO',
      DIRECTIVE: 'CHỈ THỊ',
    };
    return labelMap[documentType] || 'VĂN BẢN';
  }

  getDocumentTypeBadgeColor(documentType: string): string {
    const colorMap: { [key: string]: string } = {
      LAW: 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white',
      DECREE: 'bg-gradient-to-r from-emerald-500 to-green-600 text-white',
      CIRCULAR: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
      ORDINANCE: 'bg-gradient-to-r from-purple-500 to-pink-600 text-white',
      DECISION: 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white',
      NOTIFICATION: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white',
      DIRECTIVE: 'bg-gradient-to-r from-rose-500 to-red-600 text-white',
    };
    return (
      colorMap[documentType] ||
      'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
    );
  }

  getStatusColor(status: string): string {
    const colorMap: { [key: string]: string } = {
      VALID: 'bg-gradient-to-r from-green-500 to-emerald-600 text-white',
      EXPIRED: 'bg-gradient-to-r from-red-500 to-rose-600 text-white',
      DRAFT: 'bg-gradient-to-r from-yellow-500 to-amber-600 text-white',
      AMENDED: 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white',
      SUSPENDED: 'bg-gradient-to-r from-orange-500 to-amber-600 text-white',
    };
    return (
      colorMap[status] ||
      'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
    );
  }

  getStatusLabel(status: string): string {
    const labelMap: { [key: string]: string } = {
      VALID: 'CÒN HIỆU LỰC',
      EXPIRED: 'HẾT HIỆU LỰC',
      DRAFT: 'DỰ THẢO',
      AMENDED: 'ĐÃ SỬA ĐỔI',
      SUSPENDED: 'TẠM NGƯNG',
    };
    return labelMap[status] || 'KHÔNG XÁC ĐỊNH';
  }

  private _countArticles(chapter: any): number {
    return (
      chapter.sections?.reduce(
        (total: number, s: any) => total + (s.articles?.length || 0),
        0,
      ) ?? 0
    );
  }

  getOrganizedClauses(articleId: number): any[] {
    return this.organizedClausesMap().get(articleId) || [];
  }

  getCachedArticlesCount(chapterId: number): number {
    return this.chapterArticlesCountMap().get(chapterId) || 0;
  }

  getCachedValidSections(chapterId: number): any[] {
    return this.validSectionsMap().get(chapterId) || [];
  }

  getCachedValidSectionsCount(chapterId: number): number {
    return this.validSectionsMap().get(chapterId)?.length || 0;
  }

  toggleChapterCollapse(chapterId: number): void {
    if (this.collapsedChapters.has(chapterId)) {
      this.collapsedChapters.delete(chapterId);
    } else {
      this.collapsedChapters.add(chapterId);
    }
  }

  isChapterCollapsed(chapterId: number): boolean {
    return this.collapsedChapters.has(chapterId);
  }

  getClauseLevel(clauseNumber: string): number {
    if (!clauseNumber) return 0;
    if (clauseNumber.includes('.') && !clauseNumber.match(/^\d+$/)) {
      if (clauseNumber.match(/^\d+\.[a-zđ]$/)) {
        return 2;
      }
    }
    return 1;
  }

  isPointClause(clauseNumber: string): boolean {
    if (!clauseNumber) return false;
    return clauseNumber.match(/^\d+\.[a-zđ]$/) !== null;
  }

  getClauseDisplayNumber(clauseNumber: string): string {
    if (!clauseNumber) return '';
    const match = clauseNumber.match(/^(\d+)\.([a-zđ])$/);
    if (match) {
      const mainNumber = match[1];
      const pointLetter = match[2];
      const pointMap: { [key: string]: string } = {
        a: 'a',
        b: 'b',
        c: 'c',
        d: 'd',
        đ: 'đ',
        e: 'e',
        g: 'g',
        h: 'h',
      };
      const pointDisplay = pointMap[pointLetter] || pointLetter;
      return `${mainNumber}.${pointDisplay}`;
    }
    return clauseNumber;
  }

  organizeClauses(clauses: any[]): any[] {
    if (!clauses || clauses.length === 0) return [];

    const organized: any[] = [];
    let currentMainClause: any = null;

    const sortedClauses = [...clauses].sort((a, b) => {
      return this.compareClauseNumbers(a.clauseNumber, b.clauseNumber);
    });

    sortedClauses.forEach((clause) => {
      if (this.isMainClause(clause.clauseNumber)) {
        currentMainClause = {
          ...clause,
          isMain: true,
          subPoints: [],
        };
        organized.push(currentMainClause);
      } else if (this.isPointClause(clause.clauseNumber)) {
        const mainNumber = this.getMainClauseNumber(clause.clauseNumber);
        if (
          currentMainClause &&
          this.getMainClauseNumber(currentMainClause.clauseNumber) ===
            mainNumber
        ) {
          currentMainClause.subPoints.push(clause);
        } else {
          const mainClause = organized.find(
            (item) =>
              item.isMain &&
              this.getMainClauseNumber(item.clauseNumber) === mainNumber,
          );
          if (mainClause) {
            mainClause.subPoints.push(clause);
          } else {
            const virtualMainClause = {
              clauseNumber: mainNumber,
              content: '',
              isMain: true,
              subPoints: [clause],
              isVirtual: true,
            };
            organized.push(virtualMainClause);
          }
        }
      } else {
        organized.push(clause);
      }
    });

    return organized;
  }

  isMainClause(clauseNumber: string): boolean {
    if (!clauseNumber) return false;
    return /^\d+$/.test(clauseNumber);
  }

  getMainClauseNumber(clauseNumber: string): string {
    if (!clauseNumber) return '';
    if (this.isMainClause(clauseNumber)) {
      return clauseNumber;
    }
    const match = clauseNumber.match(/^(\d+)\./);
    return match ? match[1] : '';
  }

  compareClauseNumbers(a: string, b: string): number {
    if (!a || !b) return 0;
    const aParts = a.split('.');
    const bParts = b.split('.');

    for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
      const aPart = aParts[i] || '';
      const bPart = bParts[i] || '';

      if (i === 0) {
        const aNum = parseInt(aPart) || 0;
        const bNum = parseInt(bPart) || 0;
        if (aNum !== bNum) return aNum - bNum;
      } else {
        if (aPart !== bPart) {
          return aPart.localeCompare(bPart, 'vi');
        }
      }
    }
    return 0;
  }

  scrollToChapter(chapterId: number): void {
    const element = document.getElementById(`chapter-${chapterId}`);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
      this.collapsedChapters.delete(chapterId);
      const doc = this.documentDetail();
      if (doc) {
        const index = doc.chapters.findIndex((c) => c.id === chapterId);
        if (index !== -1) {
          this.activeChapterIndex = index;
        }
      }
    }
    this.closeMobileSidebar();
  }

  scrollToSection(sectionId: number): void {
    const element = document.getElementById(`section-${sectionId}`);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
    this.closeMobileSidebar();
  }

  scrollToArticle(articleId: number): void {
    const element = document.getElementById(`article-${articleId}`);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
    this.closeMobileSidebar();
  }

  copyToClipboard(): void {
    const doc = this.documentDetail();
    if (!doc) return;

    const textToCopy = `
${doc.title}
Số: ${doc.documentCode}
Ban hành: ${doc.issuingBody}
Ngày ban hành: ${this.formatDate(doc.issueDate)}
Hiệu lực từ: ${this.formatDate(doc.effectiveDate)}
${doc.expireDate ? `Hết hiệu lực: ${this.formatDate(doc.expireDate)}` : ''}
URL: ${doc.sourceUrl}
    `.trim();

    if (isPlatformBrowser(this.platformId)) {
      navigator.clipboard
        .writeText(textToCopy)
        .then(() =>
          this.showToast(
            'Đã sao chép thông tin văn bản vào clipboard!',
            'success',
          ),
        )
        .catch(() =>
          this.showToast(
            'Không thể sao chép thông tin. Vui lòng thử lại.',
            'error',
          ),
        );
    }
  }

  toggleBookmark(): void {
    this.bookmarked = !this.bookmarked;
    this.showToast(
      this.bookmarked
        ? 'Đã thêm vào mục yêu thích'
        : 'Đã xóa khỏi mục yêu thích',
      this.bookmarked ? 'success' : 'info',
    );
    this.saveUserPreferences();
  }

  scrollToTop(): void {
    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  toggleSidebar(): void {
    this.sidebarCollapsed = !this.sidebarCollapsed;
  }

  navigateToPreviousChapter(): void {
    const validChapters = this.validChapters();
    if (this.activeChapterIndex > 0) {
      this.activeChapterIndex--;
      const chapter = validChapters[this.activeChapterIndex];
      if (chapter) {
        this.scrollToChapter(chapter.id);
      }
    }
  }

  navigateToNextChapter(): void {
    const validChapters = this.validChapters();
    if (validChapters && this.activeChapterIndex < validChapters.length - 1) {
      this.activeChapterIndex++;
      const chapter = validChapters[this.activeChapterIndex];
      if (chapter) {
        this.scrollToChapter(chapter.id);
      }
    }
  }

  downloadDocument(): void {
    const doc = this.documentDetail();
    if (!doc?.sourceUrl || !isPlatformBrowser(this.platformId)) {
      this.showToast('Không tìm thấy đường dẫn tải văn bản', 'error');
      return;
    }
    window.open(doc.sourceUrl, '_blank');
    this.showToast('Đang mở văn bản để tải xuống...', 'info');
  }

  private saveUserPreferences(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const preferences = {
      bookmarked: this.bookmarked,
      fontSize: this.fontSize,
      sidebarCollapsed: this.sidebarCollapsed,
      collapsedChapters: Array.from(this.collapsedChapters),
    };
    localStorage.setItem('documentPreferences', JSON.stringify(preferences));
  }

  private restoreUserPreferences(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const saved = localStorage.getItem('documentPreferences');
    if (saved) {
      try {
        const preferences = JSON.parse(saved);
        this.bookmarked = preferences.bookmarked || false;
        this.fontSize = preferences.fontSize || 16;
        this.sidebarCollapsed = preferences.sidebarCollapsed || false;
        if (preferences.collapsedChapters) {
          this.collapsedChapters = new Set(preferences.collapsedChapters);
        }
        this.applyFontSize();
      } catch (error) {}
    }
  }

  private applyFontSize(): void {
    const content = document.querySelector('.document-content') as HTMLElement;
    if (content) {
      content.style.fontSize = `${this.fontSize}px`;
    }
  }

  sanitizeHtml(html: string): any {
    if (!html) return html;
    if (html.includes('<td>') || html.includes('<table class=')) {
      return this.sanitizer.bypassSecurityTrustHtml(html);
    }
    return html;
  }

  isHtmlContent(content: string): boolean {
    return (
      content?.includes('<td>') || content?.includes('<table class=') || false
    );
  }

  private showToast(
    message: string,
    type: 'success' | 'error' | 'info' | 'warning' = 'info',
  ): void {
    const id = ++this.toastCounter;
    this.toasts = [...this.toasts, { id, message, type, leaving: false }];
    this.cdr.markForCheck();
    setTimeout(() => this.removeToast(id), 3000);
  }

  removeToast(id: number): void {
    const toast = this.toasts.find((t) => t.id === id);
    if (!toast || toast.leaving) return;
    toast.leaving = true;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.toasts = this.toasts.filter((t) => t.id !== id);
      this.cdr.markForCheck();
    }, 300);
  }

  getToastIconName(type: string): string {
    const map: Record<string, string> = {
      success: 'check-circle',
      error: 'alert-circle',
      info: 'info',
      warning: 'alert-triangle',
    };
    return map[type] || 'info';
  }

  getToastIconColor(type: string): string {
    const map: Record<string, string> = {
      success: 'text-green-500',
      error: 'text-red-500',
      info: 'text-blue-500',
      warning: 'text-amber-500',
    };
    return map[type] || 'text-blue-500';
  }

  getToastBgClass(type: string): string {
    const map: Record<string, string> = {
      success: 'bg-green-50 border-green-200',
      error: 'bg-red-50 border-red-200',
      info: 'bg-blue-50 border-blue-200',
      warning: 'bg-amber-50 border-amber-200',
    };
    return map[type] || 'bg-blue-50 border-blue-200';
  }

  closeMobileSidebar(): void {
    if (this.mobileSidebarOpen) {
      this.mobileSidebarOpen = false;
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }
  }
}
