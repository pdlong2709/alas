import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { UserRole } from './shared/enums/user-role.enum';
import { guestGuard } from './core/guards/guest.guard';
import { roleMatch } from './core/guards/role.guard';
import { legalDocumentDetailResolver } from './features/legal/legal-document-detail/resolvers/legal-document-detail.resolver';
import { AdminLayoutComponent } from '@shared/components/admin-layout/admin-layout.component';

export const routes: Routes = [
    // ============ PUBLIC ============
    {
        path: 'privacyPolicy',
        loadComponent: () => import('./features/policy/privacyPolicy/pages/privacyPolicy.component').then(m => m.PrivacyPolicyComponent)
    },
    {
        path: 'termsOfService',
        loadComponent: () => import('./features/policy/termOfService/pages/term-of-service.component').then(m => m.TermOfServiceComponent)
    },
    {
        path: 'legalDocument',
        loadComponent: () => import('./features/legal/legal-document/pages/legal-document.component').then(m => m.LegalDocumentsComponent)
    },
    {
        path: 'legalDocumentDetail/:idSlug',
        resolve: { legalDocument: legalDocumentDetailResolver },
        loadComponent: () => import('./features/legal/legal-document-detail/pages/legal-document-detail.component').then(m => m.LegalDocumentDetailComponent)
    },

    // ============ GUEST ============
    {
        path: '',
        canActivate: [guestGuard],
        children: [
            {
                path: '',
                pathMatch: 'full',
                loadComponent: () =>
                    import('./shared/components/home-page/home-page.component')
                        .then(m => m.HomePageComponent)
            },
            {
                path: 'login',
                loadComponent: () => import('./features/auth/login/page/login.component').then(m => m.LoginComponent)
            },
            {
                path: 'register',
                loadComponent: () => import('./features/auth/register/page/register.component').then(m => m.RegisterComponent)
            },
            {
                path: 'forgot-password',
                loadComponent: () => import('./features/auth/forgot-password/page/forgot-password.component').then(m => m.ForgotPasswordComponent)
            },
            {
                path: 'reset-password',
                loadComponent: () => import('./features/auth/reset-password/page/reset-password.component').then(m => m.ResetPasswordComponent)
            },
            {
                path: 'legal-situation',
                loadComponent: () => import('./features/guest/legal-scenario/page/legal-situation.component').then(m => m.LegalSituationComponent)
            }, 
            {
                path: 'home',
                loadComponent: () => import('./shared/components/home-page/home-page.component').then(m => m.HomePageComponent)
            },
            {
                path: 'about-us',
                loadComponent: () => import('./shared/components/about-us/about-us.component').then(m => m.AboutUsComponent)
            },
            {
                path: 'guest-consulting',
                loadComponent: () => import('./features/guest/guest-consulting/pages/ai-chat-guest.component').then(m => m.AiChatGuestComponent)
            },

        ]
    },

    /// ============ AUTHENTICATED - Chỉ cần đăng nhập ============
    {
        path: '',
        canActivate: [authGuard],
        children: [
            {
                path: 'change-password',
                loadComponent: () => import('./features/auth/change-password/page/change-password.component').then(m => m.ChangePasswordComponent)
            }
        ]
    },

    // ============ USER ============
    {
        path: '',
        canMatch: [roleMatch],
        canActivate: [authGuard],
        data: { roles: [UserRole.USER] },
        children: [
            {
                path: 'user-home',
                loadComponent: () => import('./features/user/user-home/page/user-home.component').then(m => m.UserHomeComponent),
            },
            {
                path: 'notifications',
                loadComponent: () => import('./features/notification/notification/page/notification.component').then(m => m.NotificationComponent)
            },

            {
                path: 'profile',
                loadComponent: () => import('./features/profile/profile/page/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: 'ai-consultation',
                loadComponent: () => import('./features/user/ai-consultation/page/ai-consultation.component').then(m => m.AiConsultationComponent)
            },
            {
                path: 'bookmark',
                loadComponent: () => import('./features/user/bookmark/page/bookmark.component').then(m => m.BookmarkComponent)
            },
            {
                path: 'user-situation',
                loadComponent: () => import('./features/guest/legal-scenario/page/legal-situation.component').then(m => m.LegalSituationComponent)
            },
        ]
    },

    // ============ EXPERT ============
    {
        path: '',
        canMatch: [roleMatch],
        canActivate: [authGuard],
        data: { roles: [UserRole.EXPERT] },
        children: [
            // Route của EXPERT ở đây
            {
                path: 'expert-home',
                loadComponent: () => import('./features/expert/expert-home/page/expert-home.component').then(m => m.ExpertHomeComponent),
            },
            {
                path: 'notifications',
                loadComponent: () => import('./features/notification/notification/page/notification.component').then(m => m.NotificationComponent)
            },
            {
                path: 'profile',
                loadComponent: () => import('./features/profile/profile/page/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: 'bookmark',
                loadComponent: () => import('./features/user/bookmark/page/bookmark.component').then(m => m.BookmarkComponent)
            },
            {
                path: 'legal-scenario-management',
                loadComponent: () => import('./features/admin/legal-scenario-management/page/legal-scenario-management.component').then(m => m.LegalScenarioManagementComponent),
            },
            {
                path: 'expert/legal-documents',
                loadComponent: () => import('./features/legal/legal-document/pages/legal-document.component').then(m => m.LegalDocumentsComponent)
            },
            {
                path: 'expert/review-ai',
                loadComponent: () => import('./features/expert/expert-review/page/expert-review.component').then(m => m.ExpertReviewComponent)
            },
            {
                path: 'legal-scenarios',
                loadComponent: () => import('./features/legal/legal-scenario/pages/legal-scenario.component').then(m => m.LegalScenarioComponent)
            },
            {
                path: 'expert/legal-case-management',
                loadComponent: () => import('./features/expert/legal-case-management/page/legal-case-management.component').then(m => m.LegalCaseManagementComponent),
            },
            {
                path: 'legal-case-management/new',
                loadComponent: () => import('./features/legal/legal-scenario-form/page/legal-scenario-form.component').then(m => m.LegalScenarioFormComponent),
            },
            {
                path: 'legal-case-management/:id',
                loadComponent: () => import('./features/legal/legal-scenario-form/page/legal-scenario-form.component').then(m => m.LegalScenarioFormComponent),
            },
        ]
    },

    // ============ ADMIN ============
    {
        path: '',
        canMatch: [roleMatch],
        canActivate: [authGuard],
        data: { roles: [UserRole.ADMIN] },
        component: AdminLayoutComponent,
        children: [
            // Route của ADMIN ở đây
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
            {
                path: 'profile',
                loadComponent: () => import('./features/profile/profile/page/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: 'notifications',
                loadComponent: () => import('./features/notification/notification/page/notification.component').then(m => m.NotificationComponent)
            },
            {
                path: 'admin/dashboard',
                loadComponent: () => import('./features/admin/admin-home/page/admin-home.component').then(m => m.AdminHomeComponent),
            },
            {
                path: 'admin/legal-document-management',
                loadComponent: () => import('./features/admin/legal-document-management/page/legal-document-management.component').then(m => m.LegalDocumentManagementComponent),
            },
            {
                path: 'admin/user-management',
                loadComponent: () => import('./features/admin/user-management/page/user-management.component').then(m => m.UserManagementComponent),
            },
            {
                path: 'admin/legal-scenario-management',
                loadComponent: () => import('./features/admin/legal-scenario-management/page/legal-scenario-management.component').then(m => m.LegalScenarioManagementComponent)
            },
            {
                path: 'admin/relation-document',
                loadComponent: () => import('./features/admin/document-relationship-management/page/document-relationship-management.component').then(m => m.DocumentRelationshipManagementComponent)
            },
            {
                path: 'admin/create-account',
                loadComponent: () => import('./features/admin/create-user/page/create-user.component').then(m => m.CreateUserComponent)
            },
            {
                path: 'admin/policy-management',
                loadComponent: () => import('./features/admin/policy-management/page/policy-management.component').then(m => m.PolicyManagementComponent)
            },
            {
                path: 'admin/create-policy',
                loadComponent: () => import('./features/admin/create-policy/page/create-policy.component').then(m => m.CreatePolicyComponent)
            },
            {
                path: 'admin/create-precedent',
                loadComponent: () => import('./features/admin/create-precedent/page/create-precedent.component').then(m => m.CreatePrecedentComponent)
            },
            {
                path: 'admin/precedent/:id',
                loadComponent: () => import('./features/admin/detail-edit-precedent/page/detail-edit-precedent.component').then(m => m.DetailEditPrecedentComponent)
            },
            {
                path: 'admin/policy/:policyType/:id',
                loadComponent: () => import('./features/admin/detail-edit-policy/page/detail-edit-policy.component').then(m => m.DetailEditPolicyComponent)
            },
            {
                path: 'admin/create-legal-document',
                loadComponent: () => import('./features/admin/create-legal-document/page/create-legal-document.component').then(m => m.CreateLegalDocumentComponent)
            },
            {
                path: 'admin/legal-document/:id',
                loadComponent: () => import('./features/admin/admin-legal-document-detail/page/admin-legal-document-detail.component').then(m => m.AdminLegalDocumentDetailComponent)
            },
            {
                path: 'admin/suggested-question',
                loadComponent: () => import('./features/admin/suggested-question/page/suggested-question/suggested-question.component').then(m => m.SuggestedQuestionComponent)
            }

        ]
    },

    // ============ NOT FOUND ============
    {
        path: '**',
        redirectTo: ''
    },
];
