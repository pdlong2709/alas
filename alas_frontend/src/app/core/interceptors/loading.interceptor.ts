// core/interceptors/loading.interceptor.ts
import { HttpInterceptorFn, HttpRequest, HttpHandlerFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../loading/loading.service';

let totalRequests = 0;

export const loadingInterceptor: HttpInterceptorFn = (req: HttpRequest<unknown>, next: HttpHandlerFn) => {
  const loadingService = inject(LoadingService);
  
  totalRequests++;
  loadingService.show();
  
  const skipLoading = req.headers.has('X-Skip-Loading');
  
  if (skipLoading) {
    totalRequests--;
    if (totalRequests === 0) {
      loadingService.hide();
    }
    return next(req);
  }

  return next(req).pipe(
    finalize(() => {
      totalRequests--;
      if (totalRequests === 0) {
        loadingService.hide();
      }
    })
  );
};