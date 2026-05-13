import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideAngularModule, Mail, Lock, Eye, EyeOff, LUCIDE_ICONS, Scale, LucideIconProvider, Globe, ChevronLeft, CircleAlert, Chromium, Smartphone, User, CircleCheckBig, RectangleEllipsis, MoveLeft } from 'lucide-angular';

@Component({
  selector: 'app-auth-layout',
  imports: [
    RouterLink,
    LucideAngularModule
  ],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Mail, Lock, Eye, EyeOff, 
        Scale, Globe, ChevronLeft, 
        CircleAlert, Chromium, Smartphone,
        User, CircleCheckBig, RectangleEllipsis,
        MoveLeft
      })
    }
  ]
})
export class AuthLayoutComponent {
  @Input() title: string | null = null;
  @Input() subtitle?: string;

  featureList = [
    {
      title: 'AI Thông minh',
      desc: 'Phân tích pháp lý với độ chính xác cao, tiết kiệm thời gian'
    },
    {
      title: 'Bảo mật',
      desc: 'Mã hóa end-to-end, bảo vệ dữ liệu'
    },
    {
      title: '24/7 Hỗ trợ',
      desc: 'Luôn sẵn sàng giải đáp thắc mắc'
    },
  ];
}
