import { AsyncPipe, DatePipe, NgClass } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { LucideAngularModule } from 'lucide-angular';
import { Observable, Subscription, interval } from 'rxjs';
import { LocalStorageEnum } from '../../enums/local-storage.enum';
import { Router, RouterLink } from "@angular/router";

@Component({
    selector: 'app-verify-otp',
    templateUrl: './verify-otp.component.html',
    imports: [
        ReactiveFormsModule,
        LucideAngularModule,
        AsyncPipe,
        DatePipe,
        NgClass,
    ]
})
export class VerifyOtpComponent implements OnInit, OnDestroy {
    countdown = 0;
    canResend = true;
    private timerSub: Subscription | null = null;

    private fb = inject(FormBuilder);
    private router = inject(Router)

    otpFormErrors: { [key: string]: string } = {};
    verifySuccess = false;

    @Input() verifyType: 'register' | 'forgotPassword' = 'register';
    @Input() errorMessage$: Observable<string | null> | null = null;
    @Input() isLoading$: Observable<boolean> | null = null;
    @Input() verifyOtpState$: Observable<any> | null = null;

    @Output() submitOtp = new EventEmitter<string>();
    @Output() resend = new EventEmitter<void>();
    @Output() goBackEvent = new EventEmitter<void>();
    @Output() toLoginEvent = new EventEmitter<void>();

    // otp verify form
    otpVerifyForm: FormGroup = this.fb.group({
        otp: ['', Validators.required]
    });

    ngOnInit() {
        this.checkTimerFromStorage();
    }

    ngOnDestroy() {
        if (this.timerSub) this.timerSub.unsubscribe();
        // Lưu ý: KHÔNG xóa localStorage ở đây, để F5 còn giữ được
    }

    validateOtpForm() {
        const errors: { [key: string]: string } = {};
        if (this.otpVerifyForm.get('otp')?.invalid) {
            errors['otp'] = 'Mã OTP là bắt buộc';
        }
        return errors;
    }

    onSubmitOtp() {
        this.otpFormErrors = this.validateOtpForm();
        if (Object.keys(this.otpFormErrors).length > 0) {
            return;
        }

        const otp = this.otpVerifyForm.get('otp')!.value;
        this.submitOtp.emit(otp);
    }

    resendOtp() {
        if (!this.canResend) return;

        this.resend.emit();
        this.startTimer();
    }

    goBack() {
        // Logic quay lại trang trước đó
        this.goBackEvent.emit();
    }

    toLogin() {
        sessionStorage.removeItem(LocalStorageEnum.VERIFY_SUCCESS);
        sessionStorage.removeItem(LocalStorageEnum.PENDING_REGISTRATION_DATA);
        localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
        this.toLoginEvent.emit();
    }

    // --- Timer logic for Resend OTP ---

    // 1. Kiểm tra xem có đang đếm dở không
    checkTimerFromStorage() {
        const endTimeStr = localStorage.getItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
        if (endTimeStr) {
            const endTime = parseInt(endTimeStr, 10);
            const now = Date.now();
            const remaining = Math.ceil((endTime - now) / 1000);

            if (remaining > 0) {
                this.countdown = remaining;
                this.canResend = false;
                this.runIntervalLogic(endTime); // Tiếp tục đếm
            } else {
                // Đã hết giờ từ lúc nào đó -> Xóa storage
                // localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME);
                this.canResend = true;
            }
        } else {
            localStorage.setItem(LocalStorageEnum.OTP_RESEND_ENDTIME, '0');
        }
    }

    startTimer() {
        // Set thời điểm kết thúc là 5 phút tính từ bây giờ
        const endTime = Date.now() + 5 * 60 * 1000;
        localStorage.setItem(LocalStorageEnum.OTP_RESEND_ENDTIME, endTime.toString());

        this.countdown = 5 * 60;
        this.canResend = false;
        this.runIntervalLogic(endTime);
    }

    // Hàm chạy đếm ngược chung
    private runIntervalLogic(endTime: number) {
        if (this.timerSub) this.timerSub.unsubscribe();

        this.timerSub = interval(1000).subscribe(() => {
            const now = Date.now();
            const remaining = Math.ceil((endTime - now) / 1000);

            this.countdown = remaining;

            if (remaining <= 0) {
                this.countdown = 0;
                this.canResend = true;
                // localStorage.removeItem(LocalStorageEnum.OTP_RESEND_ENDTIME); // Xóa key
                this.timerSub?.unsubscribe();
            }
        });
    }

}