import {
  Component,
  Inject,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';

import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';

import {
  BookOpen,
  ShieldCheck,
  Users,
  Zap,
  MessageSquare,
  ArrowRight,
  Star,
  Hash,
  Home,
  User,
  CheckCircle,
  Scale,
} from 'lucide-angular';

@Component({
  selector: 'app-about-us',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    HeaderComponent,
    FooterComponent,
    LucideAngularModule,
  ],
  templateUrl: './about-us.component.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        BookOpen,
        ShieldCheck,
        Users,
        Zap,
        MessageSquare,
        ArrowRight,
        Star,
        Hash,
        Home,
        User,
        CheckCircle,
        Scale,
      }),
    },
  ],
})
export class AboutUsComponent implements OnInit {
  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  leader = {
    name: 'Phạm Đức Long',
    role: 'Team Leader',
    studentId: 'HE181065',
    initials: 'PĐL',
    skills: ['Project Management', 'System Design', 'Full-stack'],
  };

  members = [
    {
      name: 'Phạm Minh Khang',
      role: 'Member',
      studentId: 'HE186930',
      initials: 'PMK',
      accentColor: '#1a5ab4',
      bgFrom: '#ebf3ff',
      bgTo: '#dbeafe',
      borderColor: '#bfdbfe',
      skills: ['Frontend', 'UI/UX'],
    },
    {
      name: 'Lê Tuấn Nghĩa',
      role: 'Member',
      studentId: 'HE186707',
      initials: 'LTN',
      accentColor: '#a07c2a',
      bgFrom: '#fffbf0',
      bgTo: '#fef3c7',
      borderColor: '#fde68a',
      skills: ['Backend', 'Database'],
    },
    {
      name: 'Vũ Vĩnh Khang',
      role: 'Member',
      studentId: 'HE181182',
      initials: 'VVK',
      accentColor: '#1a3a5c',
      bgFrom: '#f0f7ff',
      bgTo: '#e0f2fe',
      borderColor: '#bae6fd',
      skills: ['AI / ML', 'Research'],
    },
    {
      name: 'Nguyễn Văn Cường Thắng',
      role: 'Member',
      studentId: 'HE181182',
      initials: 'NVCT',
      accentColor: '#15803d',
      bgFrom: '#f0fdf4',
      bgTo: '#dcfce7',
      borderColor: '#bbf7d0',
      skills: ['Testing', 'DevOps'],
    },
  ];

  coreValues = [
    {
      icon: 'shield-check',
      title: 'Minh bạch & Chính xác',
      desc: 'Mọi thông tin pháp lý đều được trích dẫn từ nguồn văn bản chính thống, không suy diễn hay bịa đặt. Người dùng luôn biết căn cứ pháp lý đứng sau mỗi câu trả lời.',
      bg: '#fff',
      border: '#d0e4f7',
      iconBg: '#1a3a5c',
    },
    {
      icon: 'users',
      title: 'Tiếp cận cho tất cả',
      desc: 'Pháp luật không nên là đặc quyền của giới chuyên gia. Chúng tôi xây dựng nền tảng để bất kỳ ai đều có thể hiểu và tra cứu pháp luật lao động.',
      bg: '#fffbf0',
      border: '#f0dfa0',
      iconBg: '#c9a84c',
    },
    {
      icon: 'zap',
      title: 'Đổi mới liên tục',
      desc: 'Công nghệ AI và hệ thống văn bản pháp luật luôn được cập nhật. Chúng tôi cam kết cải tiến không ngừng để mang lại trải nghiệm tốt nhất.',
      bg: '#f0f7ff',
      border: '#d0e4f7',
      iconBg: '#1a5ab4',
    },
  ];

  ngOnInit() {}
}