import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { ToastService } from "@shared/components/toast/toast.service";
import * as CreateLegalDocumentActions from "./create-legal-document.action";
import { catchError, exhaustMap, map, of, switchMap, tap, timer } from "rxjs";
import { LegalDocumentManagementService } from "@features/admin/services/legal-document-management.service";
import { OcrJobStatus } from "@shared/enums/orc-job-status.enum";

@Injectable()
export class CreateLegalDocumentEffect {
    private actions$ = inject(Actions);
    private toastService = inject(ToastService);
    private legalDocumentService = inject(LegalDocumentManagementService);
    private readonly OCR_STATUS_POLL_INTERVAL_MS = 3000;

    parseDocumentToTree$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.parseDocumentToTree),
            exhaustMap((action) =>
                this.legalDocumentService.parseDocumentToTree(action.payload).pipe(
                    map((response) =>
                        CreateLegalDocumentActions.parseDocumentToTreeSuccess({
                            documentInfo: response.data!,
                        })
                    ),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Parse file thất bại.';
                        return of(CreateLegalDocumentActions.parseDocumentToTreeFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    parseDocumentToTreeSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.parseDocumentToTreeSuccess),
                tap(() => this.toastService.success('Parse cây văn bản thành công.'))
            ),
        { dispatch: false }
    );

    parseDocumentToTreeFailure$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.parseDocumentToTreeFailure),
                tap(({ error }) => this.toastService.error(error || 'Parse file thất bại.'))
            ),
        { dispatch: false }
    );

    // Đọc file PDF bằng OCR
    parseDocumentToTreeAsync$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.parseDocumentToTreeAsync),
            exhaustMap((action) =>
                this.legalDocumentService.parseDocumentToTreeAsync(action.payload).pipe(
                    map((response) =>
                        CreateLegalDocumentActions.parseDocumentToTreeAsyncSuccess({
                            jobCreated: response.data!,
                        })
                    ),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Khởi tạo OCR job thất bại.';
                        return of(CreateLegalDocumentActions.parseDocumentToTreeAsyncFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    parseDocumentToTreeAsyncSuccess$ = createEffect(() =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.parseDocumentToTreeAsyncSuccess),
                tap(() => this.toastService.info('Đã tạo tiến trình đọc file PDF. Hệ thống đang phân tích PDF...'))
            ),
        { dispatch: false }
    );

    parseDocumentToTreeAsyncFailure$ = createEffect(() =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.parseDocumentToTreeAsyncFailure),
                tap(({ error }) => this.toastService.error(error || 'Khởi tạo tiến trình đọc file PDF thất bại.'))
            ),
        { dispatch: false }
    );

    // Bắt đầu polling trạng thái OCR job sau khi tạo thành công
    startPollingAsyncParseJob$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.parseDocumentToTreeAsyncSuccess),
            switchMap(({ jobCreated }) =>
                timer(this.OCR_STATUS_POLL_INTERVAL_MS).pipe(
                    map(() => CreateLegalDocumentActions.getAsyncParseJobStatus({ jobId: jobCreated.id }))
                )
            )
        )
    );

    getAsyncParseJobStatus$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.getAsyncParseJobStatus),
            switchMap(({ jobId }) =>
                this.legalDocumentService.getAsyncParseJobStatus(jobId).pipe(
                    map((response) =>
                        CreateLegalDocumentActions.getAsyncParseJobStatusSuccess({
                            jobStatus: response.data!,
                        })
                    ),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Không thể lấy tiến trình đọc file PDF.';
                        return of(CreateLegalDocumentActions.getAsyncParseJobStatusFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    // Tiếp tục polling hoặc lấy kết quả khi job hoàn thành
    continuePollingOrFetchResult$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.getAsyncParseJobStatusSuccess),
            switchMap(({ jobStatus }) => {
                if (jobStatus.status === OcrJobStatus.DONE) {
                    return of(CreateLegalDocumentActions.getAsyncParseJobResult({ jobId: jobStatus.id }));
                }

                if (jobStatus.status === OcrJobStatus.FAILED) {
                    return of(
                        CreateLegalDocumentActions.getAsyncParseJobStatusFailure({
                            error: jobStatus.errorMessage || 'OCR job xử lý thất bại.',
                        })
                    );
                }

                if (jobStatus.status === OcrJobStatus.CANCELLED) {
                    return of(
                        CreateLegalDocumentActions.getAsyncParseJobStatusFailure({
                            error: jobStatus.errorMessage || 'Tiến trình OCR đã được hủy.',
                        })
                    );
                }

                return timer(this.OCR_STATUS_POLL_INTERVAL_MS).pipe(
                    map(() => CreateLegalDocumentActions.getAsyncParseJobStatus({ jobId: jobStatus.id }))
                );
            })
        )
    );

    getAsyncParseJobStatusFailure$ = createEffect(() =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.getAsyncParseJobStatusFailure),
                tap(({ error }) => this.toastService.error(error || 'Tiến trình đọc file PDF xử lý thất bại.'))
            ),
        { dispatch: false }
    );

    getAsyncParseJobResult$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.getAsyncParseJobResult),
            exhaustMap(({ jobId }) =>
                this.legalDocumentService.getAsyncParseJobResult(jobId).pipe(
                    map((response) =>
                        CreateLegalDocumentActions.getAsyncParseJobResultSuccess({
                            documentInfo: response.data!,
                        })
                    ),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Không thể lấy kết quả parse OCR job.';
                        return of(CreateLegalDocumentActions.getAsyncParseJobResultFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    getAsyncParseJobResultSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.getAsyncParseJobResultSuccess),
                tap(() => this.toastService.success('Phân tích PDF thành công.'))
            ),
        { dispatch: false }
    );

    getAsyncParseJobResultFailure$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.getAsyncParseJobResultFailure),
                tap(({ error }) => this.toastService.error(error || 'Không thể lấy kết quả parse OCR job.'))
            ),
        { dispatch: false }
    );

    cancelAsyncParseJob$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.cancelAsyncParseJob),
            exhaustMap(({ jobId }) =>
                this.legalDocumentService.cancelAsyncParseJob(jobId).pipe(
                    map(() => CreateLegalDocumentActions.cancelAsyncParseJobSuccess({ jobId })),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Hủy tiến trình OCR thất bại.';
                        return of(CreateLegalDocumentActions.cancelAsyncParseJobFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    cancelAsyncParseJobSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.cancelAsyncParseJobSuccess),
                tap(() => this.toastService.info('Đã gửi yêu cầu hủy tiến trình OCR.'))
            ),
        { dispatch: false }
    );

    cancelAsyncParseJobFailure$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.cancelAsyncParseJobFailure),
                tap(({ error }) => this.toastService.error(error || 'Hủy tiến trình OCR thất bại.'))
            ),
        { dispatch: false }
    );

    createDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(CreateLegalDocumentActions.createDocument),
            exhaustMap((action) =>
                this.legalDocumentService.createDocument(action.payload).pipe(
                    map((response) =>
                        CreateLegalDocumentActions.createDocumentSuccess({
                            documentInfo: response.data!,
                        })
                    ),
                    catchError((error) => {
                        const errorMessage = error?.error?.message || 'Tạo văn bản thất bại.';
                        return of(CreateLegalDocumentActions.createDocumentFailure({ error: errorMessage }));
                    })
                )
            )
        )
    );

    createDocumentSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.createDocumentSuccess),
                tap(() => this.toastService.success('Tạo văn bản thành công.'))
            ),
        { dispatch: false }
    );

    createDocumentFailure$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(CreateLegalDocumentActions.createDocumentFailure),
                tap(({ error }) => this.toastService.error(error || 'Tạo văn bản thất bại.'))
            ),
        { dispatch: false }
    );

}