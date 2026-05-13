import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';
import {
  Home,
  Zap,
  PlayCircle,
  CheckCircle,
  ShieldCheck,
  RefreshCw,
  Mail,
  MessageCircle,
  FileText,
  BookOpen,
} from 'lucide-angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './footer.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Home,
        Zap,
        PlayCircle,
        CheckCircle,
        ShieldCheck,
        RefreshCw,
        Mail,
        MessageCircle,
        FileText,
        BookOpen,
      }),
    },
  ],
})
export class FooterComponent {
  @Output() scrollTo = new EventEmitter<string>();

  quickLinks = [
    { id: 'hero', label: 'Trang chủ', icon: 'home' },
    { id: 'features', label: 'Tính năng', icon: 'zap' },
    { id: 'ai-feature', label: 'Tư vấn AI', icon: 'message-circle' },
    { id: 'how-it-works', label: 'Cách hoạt động', icon: 'play-circle' },
  ];

  // Chủ đề đúng với Bộ luật Lao động
  legalAreasLinks = [
    {
      label: 'Bộ luật Lao động',
      href: '/legalDocument',
      icon: 'book-open',
    },
  ];

  contactInfo = [
    { icon: 'mail', text: 'phamduclong.it@gmail.com' },
    { icon: 'message-circle', text: 'letuannghia221@gmail.com' },
    { icon: 'file-text', text: 'Về chúng tôi', link: '/about-us' },
  ];

  trustBadges = [
    { icon: 'shield-check', text: 'Bảo mật nghiêm ngặt' },
    { icon: 'refresh-cw', text: 'Cập nhật văn bản liên tục' },
    { icon: 'check-circle', text: 'Chuyên gia kiểm duyệt' },
  ];

  onScrollTo(sectionId: string) {
    this.scrollTo.emit(sectionId);
  }
}
