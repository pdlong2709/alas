import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Public routes — prerender cho SEO và tải nhanh
  // { path: '', renderMode: RenderMode.Prerender },
  // { path: 'home', renderMode: RenderMode.Prerender },
  // { path: 'privacyPolicy', renderMode: RenderMode.Prerender },
  // { path: 'termsOfService', renderMode: RenderMode.Prerender },
  // { path: 'legalDocument', renderMode: RenderMode.Prerender },
  // { path: 'legal-situation', renderMode: RenderMode.Prerender },
  // { path: 'login', renderMode: RenderMode.Prerender },
  // { path: 'register', renderMode: RenderMode.Prerender },
  // { path: 'forgot-password', renderMode: RenderMode.Prerender },
  // { path: 'reset-password', renderMode: RenderMode.Prerender },

  // Fallback — tất cả route còn lại (protected, dynamic) render phía client
  // Tránh prerender cho route cần auth vì server không có auth context
  { path: '**', renderMode: RenderMode.Client }
];
