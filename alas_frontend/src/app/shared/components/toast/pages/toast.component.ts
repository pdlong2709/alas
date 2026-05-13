import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, ToastMessage } from '../services/toast.service';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
} from 'lucide-angular';
import { CheckCircle, XCircle, Info, AlertCircle, X } from 'lucide-angular';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="fixed top-4 right-4 z-50 space-y-2 w-96 max-w-full">
      <div
        *ngFor="let message of messages"
        [class]="getToastClass(message.type)"
        class="rounded-lg shadow-lg p-4 flex items-start gap-3 animate-slide-in backdrop-blur-sm bg-opacity-95"
        role="alert"
      >
        <div class="flex-shrink-0 mt-0.5">
          <ng-container [ngSwitch]="message.type">
            <i-lucide *ngSwitchCase="'success'" name="check-circle" class="w-5 h-5 text-green-500"></i-lucide>
            <i-lucide *ngSwitchCase="'error'" name="x-circle" class="w-5 h-5 text-red-500"></i-lucide>
            <i-lucide *ngSwitchCase="'info'" name="info" class="w-5 h-5 text-blue-500"></i-lucide>
            <i-lucide *ngSwitchCase="'warning'" name="alert-circle" class="w-5 h-5 text-amber-500"></i-lucide>
          </ng-container>
        </div>
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-900">{{ message.message }}</p>
        </div>
        <button
          (click)="remove(message.id)"
          class="flex-shrink-0 ml-4 -mr-2 p-1.5 rounded-md hover:bg-gray-100 transition-colors"
          type="button"
          aria-label="Đóng"
        >
          <i-lucide name="x" class="w-4 h-4 text-gray-400"></i-lucide>
        </button>
      </div>
    </div>
  `,
  styles: [`
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes slideOut {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }

    .animate-slide-in {
      animation: slideIn 0.3s ease-out forwards;
    }

    .animate-slide-out {
      animation: slideOut 0.3s ease-out forwards;
    }
  `],
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        CheckCircle,
        XCircle,
        Info,
        AlertCircle,
        X,
      }),
    },
  ],
})
export class ToastComponent implements OnInit {
  messages: ToastMessage[] = [];

  constructor(private toastService: ToastService) {}

  ngOnInit(): void {
    this.toastService.messages$.subscribe(messages => {
      this.messages = messages;
    });
  }

  getToastClass(type: ToastMessage['type']): string {
    const classes = {
      success: 'bg-green-50 border border-green-200',
      error: 'bg-red-50 border border-red-200',
      info: 'bg-blue-50 border border-blue-200',
      warning: 'bg-amber-50 border border-amber-200'
    };
    return classes[type] || 'bg-gray-50 border border-gray-200';
  }

  remove(id: number): void {
    this.toastService.remove(id);
  }
}