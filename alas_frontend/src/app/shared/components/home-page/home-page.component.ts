import {
  Component,
  HostListener,
  Inject,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, NgClass, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  Search,
  Home,
  FileText,
  Settings,
  HelpCircle,
  Menu,
  X,
  Sparkles,
  Shield,
  Headphones,
  Zap,
  BookOpen,
  Clock,
  Check,
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  ArrowRight,
  Users,
  Briefcase,
  Heart,
  Star,
  ThumbsUp,
  Globe,
  CircleAlert,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Scale,
  Smartphone,
  Calculator,
  DollarSign,
  ShieldCheck,
  BarChart,
  PlayCircle,
  RefreshCw,
  MessageCircle,
  Quote,
  User,
} from 'lucide-angular';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    HeaderComponent,
    FooterComponent,
    LucideAngularModule,
    NgClass,
  ],
  templateUrl: './home-page.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Search,
        Home,
        FileText,
        Settings,
        HelpCircle,
        Menu,
        X,
        Sparkles,
        Shield,
        Headphones,
        Zap,
        BookOpen,
        Clock,
        Check,
        CheckCircle,
        ChevronRight,
        ChevronLeft,
        MessageSquare,
        ArrowRight,
        Users,
        Briefcase,
        Heart,
        Star,
        ThumbsUp,
        Globe,
        CircleAlert,
        Mail,
        Lock,
        Eye,
        EyeOff,
        Scale,
        Smartphone,
        Calculator,
        DollarSign,
        ShieldCheck,
        BarChart,
        PlayCircle,
        RefreshCw,
        MessageCircle,
        Quote,
        User,
      }),
    },
  ],
})
export class HomePageComponent implements OnInit {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  sections = [
    'hero',
    'features',
    'ai-feature',
    'how-it-works',
    'cta',
  ];
  visibleSection = 'hero';

  isMobileMenuOpen = false;

  // AI features
  aiFeatures = [
    {
      icon: 'message-square',
      title: 'Phân tích câu hỏi & đưa ra tư vấn',
      desc: 'AI hiểu ngữ cảnh pháp lý, trích dẫn điều luật liên quan chính xác',
    },
    {
      icon: 'book-open',
      title: 'Trích dẫn văn bản pháp luật',
      desc: 'Mỗi câu trả lời đều có căn cứ pháp lý rõ ràng từ kho văn bản',
    },
    {
      icon: 'book-open',
      title: 'Tình huống/Án lệ tương tự',
      desc: 'Đề xuất tình huống, án lệ tương tự để người dùng tham khảo thêm',
    },
    {
      icon: 'check-circle',
      title: 'Chuyên gia kiểm duyệt',
      desc: 'Người dùng có thể gửi câu trả lời AI cho chuyên gia đánh giá',
    },
    {
      icon: 'clock',
      title: 'Lịch sử tra cứu',
      desc: 'Lưu lại toàn bộ lịch sử tư vấn, tìm kiếm và xóa theo nhu cầu',
    }
  ];

  // How it works steps
  howItWorks = [
    {
      icon: 'search',
      title: 'Tra cứu văn bản',
      description: 'Tìm kiếm văn bản pháp luật theo từ khóa hoặc bộ lọc',
    },
    {
      icon: 'file-text',
      title: 'Xem tình huống',
      description: 'Khám phá các tình huống điển hình do chuyên gia biên soạn',
    },
    {
      icon: 'message-square',
      title: 'Đặt câu hỏi AI',
      description: 'Đăng nhập và đặt câu hỏi pháp lý cho hệ thống AI',
    },
    {
      icon: 'check-circle',
      title: 'Nhận tư vấn',
      description: 'Nhận câu trả lời có căn cứ pháp lý, lưu và xuất tài liệu',
    },
  ];

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.updateVisibleSection();
    }
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    if (isPlatformBrowser(this.platformId)) {
      this.updateVisibleSection();
    }
  }

  updateVisibleSection() {
    if (!isPlatformBrowser(this.platformId)) return;
    const scrollPosition = window.pageYOffset + 120;
    for (const section of this.sections) {
      const element = document.getElementById(section);
      if (!element) continue;
      const top = element.offsetTop;
      const height = element.offsetHeight;
      if (scrollPosition >= top && scrollPosition < top + height) {
        this.visibleSection = section;
        break;
      }
    }
  }

  scrollToSection(id: string) {
    if (!isPlatformBrowser(this.platformId)) return;
    const el = document.getElementById(id);
    if (el) {
      this.isMobileMenuOpen = false;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  getSectionTitle(section: string): string {
    return (
      (
        {
          hero: 'Trang chủ',
          features: 'Tính năng',
          laws: 'Văn bản pháp luật',
          scenarios: 'Tình huống',
          'ai-feature': 'Tư vấn AI',
          'how-it-works': 'Cách hoạt động',
          cta: 'Đăng ký',
        } as Record<string, string>
      )[section] || section
    );
  }

  onFooterScrollTo(sectionId: string) {
    this.scrollToSection(sectionId);
  }
}
