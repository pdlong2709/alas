import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, takeUntil } from 'rxjs/operators';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import { SkeletonDetailContentComponent } from '@shared/components/skeleton';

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
} from 'lucide-angular';

import { TermOfService } from '../../../models/term-of-service.model';
import { loadTermOfServices, filterTermOfServices } from '../stores/term-of-service.action';
import {
  selectServices,
  selectLoading,
  selectError,
} from '../stores/term-of-service.selector';
import { DatePipe } from '@shared/pipes/date.pipe';

@Component({
  selector: 'app-term-of-service',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    LucideAngularModule,
    HeaderComponent,
    FooterComponent,
    ReactiveFormsModule,
    DatePipe,
    SkeletonDetailContentComponent,
  ],
  templateUrl: './term-of-service.component.html',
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
      }),
    },
  ],
})
export class TermOfServiceComponent implements OnInit, OnDestroy {
  termOfServices$!: Observable<TermOfService[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  selectedService: TermOfService | null = null;
  filteredServices: TermOfService[] = [];
  searchTerm: string = '';
  selectedCategory: string = 'all';
  selectedStatus: string = 'all';
  isFilter: boolean = false;

  private destroy$ = new Subject<void>();
  searchControl = new FormControl('');

  constructor(
    private store: Store,
    private sanitizer: DomSanitizer,
  ) {
    this.termOfServices$ = this.store.select(selectServices) as Observable<
      TermOfService[]
    >;
    this.loading$ = this.store.select(selectLoading) as Observable<boolean>;
    this.error$ = this.store.select(selectError) as Observable<string | null>;
  }

  ngOnInit(): void {
    this.store.dispatch(loadTermOfServices({ status: 'ACTIVE' }));

    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe((term) => {
      this.selectedService = null;
      this.filteredServices = [];
      const searchTerm = term ? term.trim() : '';
      this.isFilter = searchTerm.length > 0;
      this.store.dispatch(filterTermOfServices({ searchTerm }));
    })

    this.termOfServices$
      .pipe(takeUntil(this.destroy$))
      .subscribe((services) => {
        if (services && services.length > 0) {
          this.filteredServices = [...services];

          const currentSelected = this.selectedService;
          const isCurrentInList = currentSelected && services.some(s => s.id === currentSelected.id);
          if (!currentSelected || !isCurrentInList) {
            this.selectedService = services[0];
          }
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectService(service: TermOfService): void {
    this.selectedService = service;
    setTimeout(() => {
      const contentElement = document.querySelector('.service-content');
      if (contentElement) {
        contentElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 100);
  }

  formatDate(date?: string | null): string {
    if (!date) return 'Không giới hạn';
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatDateTime(date?: string | null): string {
    if (!date) return '';
    return new Date(date).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  safeHtml(content?: string | null): SafeHtml {
    if (!content) return '';

    const sanitizedContent = content
      .replace(
        /<h1/g,
        '<h1 class="mt-0 mb-3 text-3xl font-bold text-indigo-700"',
      )
      .replace(
        /<h2/g,
        '<h2 class="mt-8 mb-4 text-2xl font-semibold text-gray-900 border-b border-gray-200 pb-2"',
      )
      .replace(
        /<h3/g,
        '<h3 class="mt-6 mb-3 text-xl font-semibold text-indigo-600"',
      )
      .replace(/<p/g, '<p class="mb-4 text-gray-700 leading-relaxed"')
      .replace(/<ul/g, '<ul class="list-disc pl-6 my-4 space-y-2"')
      .replace(/<ol/g, '<ol class="list-decimal pl-6 my-4 space-y-2"')
      .replace(/<li/g, '<li class="text-gray-700"')
      .replace(
        /<blockquote/g,
        '<blockquote class="border-l-4 border-indigo-500 pl-4 italic text-gray-600 my-6 bg-indigo-50 py-3 rounded-r-lg"',
      )
      .replace(/<strong/g, '<strong class="font-semibold text-gray-900"');

    return this.sanitizer.bypassSecurityTrustHtml(sanitizedContent);
  }

  getVersionBadgeColor(version: string): string {
    if (version.includes('beta')) return 'bg-purple-100 text-purple-800';
    if (version.startsWith('2.')) return 'bg-indigo-100 text-indigo-800';
    if (version.startsWith('1.')) return 'bg-blue-100 text-blue-800';
    if (version.startsWith('0.')) return 'bg-gray-100 text-gray-800';
    return 'bg-green-100 text-green-800';
  }

  getStatusColor(status: string | null): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800';
      case 'EXPIRED':
        return 'bg-red-100 text-red-800';
      case 'DRAFT':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  getServiceIcon(title: string): string {
    if (title.includes('Dịch Vụ')) return 'scale';
    if (title.includes('pháp luật')) return 'gavel';
    if (title.includes('chính')) return 'file-text';
    if (title.includes('phụ')) return 'book-open';
    return 'scale';
  }

  getServiceCategory(version: string): string {
    if (version.includes('beta')) return 'minor';
    if (version.startsWith('2.')) return 'major';
    if (version.startsWith('1.')) return 'current';
    if (version.includes('Luật')) return 'legal_update';
    return 'archived';
  }

  getServiceColor(version: string): string {
    const category = this.getServiceCategory(version);
    switch (category) {
      case 'current':
        return 'blue';
      case 'major':
        return 'indigo';
      case 'minor':
        return 'purple';
      case 'legal_update':
        return 'red';
      case 'archived':
        return 'gray';
      default:
        return 'green';
    }
  }

  getServiceCategoryLabel(version: string): string {
    const category = this.getServiceCategory(version);
    switch (category) {
      case 'current':
        return 'Phiên bản hiện tại';
      case 'major':
        return 'Phiên bản chính';
      case 'minor':
        return 'Phiên bản phụ';
      case 'legal_update':
        return 'Cập nhật pháp luật';
      case 'archived':
        return 'Phiên bản cũ';
      default:
        return 'Phiên bản';
    }
  }

  trackByServiceId(index: number, service: TermOfService): number {
    return service.id;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.searchControl.setValue('');
  }

  extractFirstParagraph(content: string): string {
    if (!content) return '';
    const text = content
      .replace(/<style[^>]*>.*?<\/style>/gi, '')
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    return text.length > 150 ? text.substring(0, 150) + '...' : text;
  }

  isExpiredService(service: TermOfService): boolean {
    return service.status === 'EXPIRED';
  }
}
