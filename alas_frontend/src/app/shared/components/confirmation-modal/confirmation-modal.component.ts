import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LUCIDE_ICONS, LucideAngularModule, LucideIconProvider, Send, ShieldAlert, ShieldCheck, Trash2, Upload } from 'lucide-angular';

export type ConfirmModalType = 'info' | 'warning' | 'danger' | 'success';

export interface ConfirmModalConfig {
  type: ConfirmModalType;
  icon: string;
  title: string;
  message: string;
  confirmText: string;
  cancelText?: string;
  loadingText?: string;
  isLoading?: boolean;
  requireReason?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
}

const TYPE_STYLES: Record<ConfirmModalType, { iconBg: string; iconColor: string; confirmBg: string }> = {
  info: {
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    confirmBg: 'bg-blue-600 hover:bg-blue-700',
  },
  warning: {
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    confirmBg: 'bg-amber-600 hover:bg-amber-700',
  },
  danger: {
    iconBg: 'bg-red-100',
    iconColor: 'text-red-600',
    confirmBg: 'bg-red-600 hover:bg-red-700',
  },
  success: {
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    confirmBg: 'bg-green-600 hover:bg-green-700',
  },
};

@Component({
  selector: 'app-confirmation-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './confirmation-modal.component.html',
  providers: [
      {
        provide: LUCIDE_ICONS,
        useValue: new LucideIconProvider({
            Send, Trash2, ShieldAlert, ShieldCheck, Upload
        }),
      },
    ],
})
export class ConfirmationModalComponent {
  @Input() config!: ConfirmModalConfig;
  @Output() confirmed = new EventEmitter<string | void>();
  @Output() cancelled = new EventEmitter<void>();

  reason = '';

  get styles() {
    return TYPE_STYLES[this.config.type] || TYPE_STYLES['info'];
  }

  get isConfirmDisabled(): boolean {
    return (
      !!this.config.isLoading ||
      (!!this.config.requireReason && !this.reason.trim())
    );
  }

  onBackdropClick(): void {
    this.cancelled.emit();
  }

  onCancel(): void {
    this.cancelled.emit();
  }

  onConfirm(): void {
    if (this.config.requireReason) {
      this.confirmed.emit(this.reason.trim());
    } else {
      this.confirmed.emit();
    }
  }
}
