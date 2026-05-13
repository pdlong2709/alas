import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private messages = new BehaviorSubject<ToastMessage[]>([]);
  private currentId = 0;

  messages$: Observable<ToastMessage[]> = this.messages.asObservable();

  show(message: string, type: ToastMessage['type'] = 'info', duration: number = 3000): void {
    const id = ++this.currentId;
    const newMessage: ToastMessage = { id, type, message, duration };
    
    const currentMessages = this.messages.getValue();
    this.messages.next([...currentMessages, newMessage]);

    // Auto remove after duration
    setTimeout(() => {
      this.remove(id);
    }, duration);
  }

  success(message: string, duration?: number): void {
    this.show(message, 'success', duration);
  }

  error(message: string, duration?: number): void {
    this.show(message, 'error', duration);
  }

  info(message: string, duration?: number): void {
    this.show(message, 'info', duration);
  }

  warning(message: string, duration?: number): void {
    this.show(message, 'warning', duration);
  }

  remove(id: number): void {
    const currentMessages = this.messages.getValue();
    const filteredMessages = currentMessages.filter(msg => msg.id !== id);
    this.messages.next(filteredMessages);
  }

  clear(): void {
    this.messages.next([]);
  }
}