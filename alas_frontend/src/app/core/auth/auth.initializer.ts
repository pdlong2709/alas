// core/auth/auth.initializer.ts
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Store } from '@ngrx/store';
import { firstValueFrom, filter, take } from 'rxjs';
import { initAuth } from '../../features/auth/login/store/auth.action';
import { selectIsInitialized } from '../../features/auth/login/store/auth.selector';

export async function initializeAuth(): Promise<void> {
  const store = inject(Store);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) return;

  store.dispatch(initAuth());

  await firstValueFrom(
    store.select(selectIsInitialized).pipe(
      filter(initialized => initialized),
      take(1)
    )
  );
}