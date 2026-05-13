import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface LoadingState {
  isLoading: boolean;
  message: string;
}

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  private loadingSubject = new BehaviorSubject<LoadingState>({
    isLoading: false,
    message: 'Đang xử lý, vui lòng đợi...'
  });
  
  loading$ = this.loadingSubject.asObservable();

  show(message: string = 'Đang xử lý, vui lòng đợi...'): void {
    this.loadingSubject.next({ isLoading: true, message });
  }

  hide(): void {
    this.loadingSubject.next({ isLoading: false, message: '' });
  }

  // Helper method để tự động show/hide khi thực hiện promise/observable
  async withLoading<T>(promise: Promise<T>, message?: string): Promise<T> {
    this.show(message);
    try {
      const result = await promise;
      return result;
    } finally {
      this.hide();
    }
  }
}