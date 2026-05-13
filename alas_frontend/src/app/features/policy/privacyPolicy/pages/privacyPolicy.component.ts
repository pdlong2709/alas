import { Component, OnInit, OnDestroy, inject, Signal, signal, WritableSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, filter, switchMap, take, takeUntil } from 'rxjs/operators';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

import { HeaderComponent } from '../../../../shared/components/header/header.component';
import { FooterComponent } from '../../../../shared/components/footer/footer.component';
import { DatePipe } from '@shared/pipes/date.pipe';
import { SkeletonDetailContentComponent } from '@shared/components/skeleton';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  Shield,
  FileText,
  Lock,
  Eye,
  Users,
  Globe,
  ChevronRight,
  ShieldCheck,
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
  Download,
  Cpu,
  Scale,
  Zap,
  Search,
  UserCheck,
  BarChart,
  Server,
  BookOpen,
  MessageSquare,
  ExternalLink,
  Archive,
  Key,
  Users2,
  FileBarChart,
  Code,
  Gavel,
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
} from 'lucide-angular';

import { PrivacyPolicy } from '../../../models/privacy-policy.model';
import { loadPrivacyPolicies, filterPrivacyPolicies } from '../stores/privacy-policy.action';
import {
  selectPolicies,
  selectLoading,
  selectError,
} from '../stores/privacy-policy.selector';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-privacy-policy',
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
  templateUrl: './privacy-policy.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Shield,
        FileText,
        Lock,
        Eye,
        Users,
        Globe,
        ChevronRight,
        ShieldCheck,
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
        Download,
        Cpu,
        Scale,
        Zap,
        Search,
        UserCheck,
        BarChart,
        Server,
        BookOpen,
        MessageSquare,
        ExternalLink,
        Archive,
        Key,
        Users2,
        FileBarChart,
        Code,
        Gavel,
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
      }),
    },
  ],
})
export class PrivacyPolicyComponent implements OnInit, OnDestroy {
  private store = inject(Store);

  privacyPolicies$!: Observable<PrivacyPolicy[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  selectedPolicy: PrivacyPolicy | null = null;
  selectedPolicySignal: WritableSignal<PrivacyPolicy | null> = signal(null);
  filteredPolicies: PrivacyPolicy[] = [];
  filteredPolicy = toSignal(this.store.select(selectPolicies));
  searchControl = new FormControl('');

  // Thêm biến để track trạng thái loading dữ liệu
  hasLoadedData: boolean = false;

  private destroy$ = new Subject<void>();

  constructor(
    private sanitizer: DomSanitizer,
  ) {
    this.privacyPolicies$ = this.store.select(selectPolicies) as Observable<
      PrivacyPolicy[]
    >;
    this.loading$ = this.store.select(selectLoading) as Observable<boolean>;
    this.error$ = this.store.select(selectError) as Observable<string | null>;
  }

  ngOnInit(): void {
    this.store.dispatch(loadPrivacyPolicies({ status: 'ACTIVE' }));

    this.searchControl.valueChanges.pipe(
      // chờ 500ms sau khi người dùng ngừng gõ
      debounceTime(300),
      // chỉ xử lý khi giá trị thay đổi
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe((term) => {
      const searchTerm = term ? term.trim() : '';
      this.store.dispatch(filterPrivacyPolicies({ searchTerm: searchTerm }))
    });

    this.privacyPolicies$
      .pipe(takeUntil(this.destroy$))
      .subscribe((policies) => {
        if (policies && policies.length > 0) {
          this.hasLoadedData = true;

          const currentSelected = this.selectedPolicySignal();
          const isCurrentInList = currentSelected && policies.some(p => p.id === currentSelected.id);
          if (!currentSelected || !isCurrentInList) {
            this.selectedPolicySignal.set(policies[0]);
          }
        } else {
          // this.selectedPolicy = null;
          this.selectedPolicySignal.set(null);
          this.hasLoadedData = true; // Đánh dấu đã load xong dù có data hay không
        }
      });

    // Xử lý trường hợp có lỗi
    this.error$.pipe(takeUntil(this.destroy$)).subscribe((error) => {
      if (error) {
        this.hasLoadedData = true;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  selectPolicy(policy: PrivacyPolicy): void {
    // this.selectedPolicy = policy;
    this.selectedPolicySignal.set(policy);

    // Cuộn đến phần nội dung chính sách
    setTimeout(() => {
      const contentElement = document.querySelector('.policy-content');
      if (contentElement) {
        contentElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    }, 100);
  }

  trackById(index: number, policy: PrivacyPolicy): number {
    return policy.id;
  }

  formatDate(date?: string | null): string {
    if (!date) return 'Không giới hạn';
    try {
      return new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return date;
    }
  }

  formatDateTime(date?: string | null): string {
    if (!date) return '';
    try {
      return new Date(date).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return date;
    }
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

  getPolicyIcon(title: string): string {
    if (title.includes('Bảo Mật') || title.includes('Privacy')) return 'shield';
    if (title.includes('An ninh mạng')) return 'shield-alert';
    if (title.includes('Dữ liệu cá nhân')) return 'lock';
    if (title.includes('Tuân thủ')) return 'gavel';
    if (title.includes('Phiên bản') || title.includes('Version'))
      return 'file-text';
    return 'shield-check';
  }

  getPolicyCategory(version: string): string {
    if (version.startsWith('2.')) return 'current';
    if (version.startsWith('1.')) return 'archived';
    if (version.includes('NĐ-CP')) return 'compliance';
    if (version.includes('personal') || version.includes('data'))
      return 'personal_data';
    if (version.includes('security') || version.includes('mạng'))
      return 'security';
    return 'general';
  }

  getPolicyColor(version: string): string {
    const category = this.getPolicyCategory(version);
    switch (category) {
      case 'current':
        return 'blue';
      case 'archived':
        return 'gray';
      case 'compliance':
        return 'green';
      case 'personal_data':
        return 'indigo';
      case 'security':
        return 'red';
      default:
        return 'gray';
    }
  }

  getPolicyCategoryLabel(version: string): string {
    const category = this.getPolicyCategory(version);
    switch (category) {
      case 'current':
        return 'Phiên bản hiện hành';
      case 'archived':
        return 'Phiên bản cũ';
      case 'compliance':
        return 'Tuân thủ pháp luật';
      case 'personal_data':
        return 'Bảo vệ dữ liệu cá nhân';
      case 'security':
        return 'An ninh mạng';
      default:
        return 'Chung';
    }
  }

  getPolicyBackgroundClass(status: string | null): string {
    switch (status) {
      case 'ACTIVE':
        return 'from-blue-600 to-indigo-700';
      case 'EXPIRED':
        return 'from-gray-600 to-gray-700';
      case 'DRAFT':
        return 'from-yellow-600 to-amber-700';
      default:
        return 'from-blue-600 to-indigo-700';
    }
  }

  getStatusText(status: string | null): string {
    switch (status) {
      case 'ACTIVE':
        return 'ĐANG HOẠT ĐỘNG';
      case 'EXPIRED':
        return 'ĐÃ HẾT HẠN';
      case 'DRAFT':
        return 'BẢN NHÁP';
      default:
        return 'KHÔNG XÁC ĐỊNH';
    }
  }

  clearFilters(): void {
    this.searchControl.setValue('');
  }

  extractFirstParagraph(content: string): string {
    try {
      if (!content) return '';

      // Ưu tiên lấy <p> đầu tiên nếu có
      const matchP = content.match(/<p[^>]*>(.*?)<\/p>/i);

      let text = '';

      if (matchP && matchP[1]) {
        text = matchP[1];
      } else {
        // Nếu không có <p> thì lấy toàn bộ nội dung
        text = content;
      }

      // Xoá style, script
      text = text
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');

      // Xoá toàn bộ tag HTML
      text = text
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      // 5Giới hạn 150 ký tự
      return text.length > 150 ? text.substring(0, 150) + '...' : text;
    } catch (error) {
      console.error('Error extracting first paragraph:', error);
      return 'Nội dung chính sách bảo mật thông tin cá nhân ALAS...';
    }
  }

  isExpiredPolicy(policy: PrivacyPolicy): boolean {
    return policy.status === 'EXPIRED';
  }

  // Hàm kiểm tra xem policy có tuân thủ Nghị định 13/2023 không
  isCompliantWithND13(policy: PrivacyPolicy): boolean {
    return (
      policy.content.includes('Nghị định 13/2023/NĐ-CP') ||
      policy.version.includes('2.1')
    );
  }

  // Hàm kiểm tra xem policy có liên quan đến bảo vệ dữ liệu cá nhân
  isPersonalDataPolicy(policy: PrivacyPolicy): boolean {
    return (
      policy.title.includes('Thông Tin Cá Nhân') ||
      policy.content.includes('dữ liệu cá nhân')
    );
  }
}
