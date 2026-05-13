import {
  ApplicationConfig,
  provideAppInitializer,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import {
  provideClientHydration,
  withEventReplay,
} from '@angular/platform-browser';
import { provideState, provideStore } from '@ngrx/store';
import {
  provideHttpClient,
  withFetch,
  withInterceptors,
} from '@angular/common/http';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { provideEffects } from '@ngrx/effects';
import { privacyPolicyReducer } from './features/policy/privacyPolicy/stores/privacy-policy.reducer';
import { PrivacyPolicyEffects } from './features/policy/privacyPolicy/stores/privacy-policy.effect';
import { AuthEffects } from './features/auth/login/store/auth.effect';
import { authReducer } from './features/auth/login/store/auth.reducer';
import {
  SocialAuthServiceConfig,
  GoogleLoginProvider,
} from '@abacritt/angularx-social-login';
import { provideAnimations } from '@angular/platform-browser/animations';
import { environment } from '../environments/environment';
import { registerReducer } from './features/auth/register/store/register.reducer';
import { RegisterEffects } from './features/auth/register/store/register.effect';
import { termOfServiceReducer } from './features/policy/termOfService/stores/term-of-service.reducer';
import { TermOfServiceEffects } from './features/policy/termOfService/stores/term-of-service.effect';
import { legalDocumentReducer } from './features/legal/legal-document/stores/legal-document.reducer';
import { LegalDocumentEffects } from './features/legal/legal-document/stores/legal-document.effect';
import { legalDocumentDetailReducer } from './features/legal/legal-document-detail/stores/legal-document-detail.reducer';
import { LegalDocumentDetailEffects } from './features/legal/legal-document-detail/stores/legal-document-detail.effect';
import { forgotPasswordReducer } from './features/auth/forgot-password/store/forgot-password.reducer';
import { ForgotPasswordEffects } from './features/auth/forgot-password/store/forgot-password.effect';
import { changePasswordReducer } from './features/auth/change-password/store/change-password.reducer';
import { ChangePasswordEffect } from './features/auth/change-password/store/change-password.effect';
import { resetPasswordReducer } from './features/auth/reset-password/store/reset-password.reducer';
import { ResetPasswordEffect } from './features/auth/reset-password/store/reset-password.effect';
import { legalScenarioReducer } from './features/legal/legal-scenario/store/legal-scenario.reducer';
import { LegalScenarioEffects } from './features/legal/legal-scenario/store/legal-scenario.effect';
import { initializeAuth } from './core/auth/auth.initializer';
import { profileReducer } from '@features/profile/profile/store/profile.reducer';
import { ProfileEffects } from '@features/profile/profile/store/profile.effect';
import { adminHomeReducer } from '@features/admin/admin-home/store/admin-home.reducer';
import { AdminHomeEffects } from '@features/admin/admin-home/store/admin-home.effect';
import { legalDocMgmtReducer } from '@features/admin/legal-document-management/store/legal-document-management.reducer';
import { LegalDocMgmtEffects } from '@features/admin/legal-document-management/store/legal-document-management.effect';
import { legalScenarioMgmtReducer } from '@features/admin/legal-scenario-management/store/legal-scenario-management.reducer';
import { LegalScenarioMgmtEffects } from '@features/admin/legal-scenario-management/store/legal-scenario-management.effect';
import { userMgmtReducer } from '@features/admin/user-management/store/user-management.reducer';
import { UserMgmtEffects } from '@features/admin/user-management/store/user-management.effect';
import { legalSituationReducer } from '@features/guest/legal-scenario/store/legal-situation.reducer';
import { LegalSituationEffects } from '@features/guest/legal-scenario/store/legal-situation.effect';
import { legalCaseMngReducer } from '@features/expert/legal-case-management/store/legal-case-management.reducer';
import { LegalCaseManagementEffects } from '@features/expert/legal-case-management/store/legal-case-management.effect';
import { NotificationEffects } from '@features/notification/notification/store/notification.effect';
import { notificationReducer } from '@features/notification/notification/store/notification.reducer';
import { ExpertReviewEffects } from '@features/expert/expert-review/store/expert-review.effect';
import { expertReviewReducer } from '@features/expert/expert-review/store/expert-review.reducer';
import { aiChatReducer } from '@features/user/ai-consultation/store/ai-consultation.reducer';
import { AiChatEffects } from '@features/user/ai-consultation/store/ai-consultation.effect';
import { createUserReducer } from '@features/admin/create-user/store/create-user.reducer';
import { CreateUserEffects } from '@features/admin/create-user/store/create-user.effect';
import { legalScenarioFormReducer } from '@features/legal/legal-scenario-form/store/legal-scenario-form.reducer';
import { LegalScenarioFormEffects } from '@features/legal/legal-scenario-form/store/legal-scenario-form.effect';
import { bookmarkReducer } from '@features/user/bookmark/store/bookmark.reducer';
import { BookmarkEffects } from '@features/user/bookmark/store/bookmark.effect';
import { policyManagementReducer } from '@features/admin/policy-management/store/policy-management.reducer';
import { PolicyManagementEffects } from '@features/admin/policy-management/store/policy-management.effect';
import { CreatePolicyEffects } from '@features/admin/create-policy/store/create-policy.effect';
import { createPolicyReducer } from '@features/admin/create-policy/store/create-policy.reducer';
import { DetailEditPolicyEffects } from '@features/admin/detail-edit-policy/store/detail-edit-policy.effect';
import { detailEditPolicyReducer } from '@features/admin/detail-edit-policy/store/detail-edit-policy.reducer';
import { createPrecedentReducer } from '@features/admin/create-precedent/store/create-precedent.reducer';
import { CreatePrecedentEffects } from '@features/admin/create-precedent/store/create-precedent.effect';
import { DetailEditPrecedentEffect } from '@features/admin/detail-edit-precedent/store/detail-edit-precedent.effect';
import { detailEditPrecedentReducer } from '@features/admin/detail-edit-precedent/store/detail-edit-precedent.reducer';
import { documentRelationshipReducer } from '@features/admin/document-relationship-management/store/document-relationship.reducer';
import { DocumentRelationshipEffects } from '@features/admin/document-relationship-management/store/document-relationship.effect';
import { creatLegalDocumentReducer } from '@features/admin/create-legal-document/store/create-legal-document.reducer';
import { CreateLegalDocumentEffect } from '@features/admin/create-legal-document/store/create-legal-document.effect';
import { loadingInterceptor } from '@core/interceptors/loading.interceptor';
import { suggestedQuestionReducer } from '@features/admin/suggested-question/store/suggested-question.reducer';
import { SuggestedQuestionEffects } from '@features/admin/suggested-question/store/suggested-question.effect';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideClientHydration(withEventReplay()),
    provideStore(),
    provideState({ name: 'auth', reducer: authReducer }),
    provideState({ name: 'privacyPolicy', reducer: privacyPolicyReducer }),
    provideState({ name: 'register', reducer: registerReducer }),
    provideState({ name: 'termOfService', reducer: termOfServiceReducer }),
    provideState({ name: 'legalDocument', reducer: legalDocumentReducer }),
    provideState({
      name: 'legalDocumentDetail',
      reducer: legalDocumentDetailReducer,
    }),
    provideState({ name: 'forgotPassword', reducer: forgotPasswordReducer }),
    provideState({ name: 'changePassword', reducer: changePasswordReducer }),
    provideState({ name: 'resetPassword', reducer: resetPasswordReducer }),
    provideState({ name: 'legalScenario', reducer: legalScenarioReducer }),
    provideState({ name: 'profile', reducer: profileReducer }),
    provideState({ name: 'adminHome', reducer: adminHomeReducer }),
    provideState({ name: 'legalDocMgmt', reducer: legalDocMgmtReducer }),
    provideState({
      name: 'legalScenarioMgmt',
      reducer: legalScenarioMgmtReducer,
    }),
    provideState({ name: 'userMgmt', reducer: userMgmtReducer }),
    provideState({ name: 'legalSituation', reducer: legalSituationReducer }),
    provideState({ name: 'legalCaseMng', reducer: legalCaseMngReducer }),
    provideState({ name: 'notification', reducer: notificationReducer }),
    provideState({ name: 'expertReview', reducer: expertReviewReducer }),
    provideState({ name: 'aiChat', reducer: aiChatReducer }),
    provideState({ name: 'createUser', reducer: createUserReducer }),
    provideState({ name: 'legalScenarioForm', reducer: legalScenarioFormReducer }),
    provideState({ name: 'bookmark', reducer: bookmarkReducer }),
    provideState({ name: 'policyManagement', reducer: policyManagementReducer }),
    provideState({ name: 'createPolicy', reducer: createPolicyReducer }),
    provideState({ name: 'createPrecedent', reducer: createPrecedentReducer }),
    provideState({ name: 'detailEditPolicy', reducer: detailEditPolicyReducer }),
    provideState({ name: 'detailEditPrecedent', reducer: detailEditPrecedentReducer }),
    provideState({ name: 'createLegalDocument', reducer: creatLegalDocumentReducer }),
    provideState({ name: 'documentRelationship', reducer: documentRelationshipReducer }),
    provideState({ name: 'suggestedQuestion', reducer: suggestedQuestionReducer }),
    provideEffects([
      AuthEffects,
      PrivacyPolicyEffects,
      TermOfServiceEffects,
      LegalDocumentEffects,
      LegalDocumentDetailEffects,
      RegisterEffects,
      ForgotPasswordEffects,
      ChangePasswordEffect,
      ResetPasswordEffect,
      LegalScenarioEffects,
      ProfileEffects,
      AdminHomeEffects,
      LegalDocMgmtEffects,
      LegalScenarioMgmtEffects,
      UserMgmtEffects,
      LegalSituationEffects,
      LegalCaseManagementEffects,
      NotificationEffects,
      ExpertReviewEffects,
      AiChatEffects,
      CreateUserEffects,
      LegalScenarioFormEffects,
      BookmarkEffects,
      PolicyManagementEffects,
      CreatePolicyEffects,
      CreatePrecedentEffects,
      DetailEditPolicyEffects,
      DetailEditPrecedentEffect,
      CreateLegalDocumentEffect,
      DocumentRelationshipEffects,
      SuggestedQuestionEffects,
    ]),
    provideHttpClient(withFetch(), withInterceptors([authInterceptor, loadingInterceptor])),
    provideAppInitializer(initializeAuth),
    {
      provide: 'SocialAuthServiceConfig',
      useValue: {
        autoLogin: false,
        lang: 'vi',
        providers: [
          {
            id: GoogleLoginProvider.PROVIDER_ID,
            provider: new GoogleLoginProvider(environment.googleClientId, {
              oneTapEnabled: false,
              prompt: 'select_account',
            }),
          },
        ],
        onError: (err) => {
          console.error(err);
        },
      } as SocialAuthServiceConfig,
    },
    provideAnimations(),
  ],
};
