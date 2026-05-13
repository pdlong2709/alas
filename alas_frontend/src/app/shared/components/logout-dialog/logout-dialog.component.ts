import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

export interface LogoutDialogData {
  title: string;
  message: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonColor?: 'primary' | 'accent' | 'warn';
}

@Component({
  selector: 'app-confirmation-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule],
  templateUrl: './logout-dialog.component.html',
})
export class LogoutDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<LogoutDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: LogoutDialogData
  ) {}

  /**
   * Xử lý khi người dùng click xác nhận
   */
  onConfirm(): void {
    this.dialogRef.close(true);
  }

  /**
   * Xử lý khi người dùng click hủy
   */
  onCancel(): void {
    this.dialogRef.close(false);
  }
}