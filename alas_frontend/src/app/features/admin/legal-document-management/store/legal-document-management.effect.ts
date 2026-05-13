import { inject, Injectable } from "@angular/core";
import { Actions, createEffect, ofType } from "@ngrx/effects";
import { LegalDocumentManagementService } from "../../services/legal-document-management.service";
import * as LegalDocMgmtActions from "./legal-document-management.action";
import { catchError, concatMap, exhaustMap, map, of } from "rxjs";
import { LegalDocument, StatisticDocumentResponse } from "@features/models/legal-document.model";
import { PageInfo } from "@shared/models/api-response.model";
import { LegalDocumentService } from "@features/legal/services/legal-document.service";

@Injectable()
export class LegalDocMgmtEffects {
    private actions$ = inject(Actions);
    private legalDocService = inject(LegalDocumentManagementService);
    private legalDocumentService = inject(LegalDocumentService);

    findAllLegalDocuments$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.findAllLegalDocuments),
            exhaustMap((action) =>
                this.legalDocService.findAllLegalDocument(action.payload).pipe(
                    map((response) => {
                        const pageData = response?.data;
                        const content = (pageData?.content ?? []) as unknown;

                        const documents = Array.isArray(content)
                            ? Array.isArray(content[0])
                                ? (content as LegalDocument[][]).flat()
                                : (content as LegalDocument[])
                            : [];

                        const pageInfo: PageInfo = {
                            totalElements: pageData?.totalElements ?? 0,
                            totalPages: pageData?.totalPages ?? 0,
                            size: pageData?.size ?? action.payload.size,
                            number: pageData?.number ?? action.payload.page,
                            first: pageData?.first ?? true,
                            last: pageData?.last ?? true,
                            numberOfElements: pageData?.numberOfElements ?? documents.length,
                            empty: pageData?.empty ?? documents.length === 0,
                        };

                        return LegalDocMgmtActions.findAllLegalDocumentsSuccess({
                            documents,
                            pageInfo,
                        });
                    }),
                    catchError((error) => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || "Không thể tải danh sách văn bản";

                        return of(LegalDocMgmtActions.findAllLegalDocumentsFailure({
                            error: errorMessage,
                        }));
                    })
                )
            )
        )
    );

    validDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.validDocument),
            concatMap(({ payload, filterPayload }) =>
                this.legalDocService.validDocument(payload).pipe(
                    concatMap(() => [
                        LegalDocMgmtActions.validDocumentSuccess(),
                        LegalDocMgmtActions.filterLegalDocuments({ payload: filterPayload }),
                        LegalDocMgmtActions.loadStatisticDocument({ payload: { userId: payload.userId } }),
                    ]),
                    catchError((error) =>
                        of(LegalDocMgmtActions.validDocumentFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    loadStatisticDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.loadStatisticDocument),
            exhaustMap(({ payload }) =>
                this.legalDocService.statisticDocument(payload).pipe(
                    map((response) => {
                        const statistics: StatisticDocumentResponse = {
                            total: response?.data?.total ?? 0,
                            draftDocument: response?.data?.draftDocument ?? 0,
                            validDocument: response?.data?.validDocument ?? 0,
                            inValidDocument: response?.data?.inValidDocument ?? 0,
                        };

                        return LegalDocMgmtActions.loadStatisticDocumentSuccess({ statistics });
                    }),
                    catchError((error) =>
                        of(
                            LegalDocMgmtActions.loadStatisticDocumentFailure({
                                error: this.getErrorMessage(error),
                            })
                        )
                    )
                )
            )
        )
    );

    filterLegalDocuments$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.filterLegalDocuments),
            exhaustMap((action) =>
                this.legalDocumentService.filterLegalDocument(action.payload).pipe(
                    map((response) => {
                        if (response.status !== 'SUCCESS' || !response.data) {
                            if (this.isNoDataResponse(response.message)) {
                                return LegalDocMgmtActions.filterLegalDocumentsSuccess({
                                    documents: [],
                                    pageInfo: this.createEmptyPageInfo(action.payload.page, action.payload.size),
                                });
                            }

                            return LegalDocMgmtActions.filterLegalDocumentsFailure({
                                error: response.message || 'Không thể lọc danh sách văn bản',
                            });
                        }

                        const pageData = response.data;
                        const documents = pageData.content ?? [];

                        const pageInfo: PageInfo = {
                            totalElements: pageData.totalElements ?? 0,
                            totalPages: pageData.totalPages ?? 0,
                            size: pageData.size ?? action.payload.size,
                            number: pageData.number ?? action.payload.page,
                            first: pageData.first ?? true,
                            last: pageData.last ?? true,
                            numberOfElements: pageData.numberOfElements ?? documents.length,
                            empty: pageData.empty ?? documents.length === 0,
                        };

                        return LegalDocMgmtActions.filterLegalDocumentsSuccess({
                            documents,
                            pageInfo,
                        });
                    }),
                    catchError((error) => {
                        const errorResponse = error?.error;
                        const errorMessage = errorResponse?.message || 'Không thể lọc danh sách văn bản';
                        const statusCode = error?.status;

                        if (this.isNoDataResponse(errorMessage, statusCode)) {
                            return of(
                                LegalDocMgmtActions.filterLegalDocumentsSuccess({
                                    documents: [],
                                    pageInfo: this.createEmptyPageInfo(action.payload.page, action.payload.size),
                                })
                            );
                        }

                        return of(
                            LegalDocMgmtActions.filterLegalDocumentsFailure({
                                error: errorMessage,
                            })
                        );
                    })
                )
            )
        )
    );

    private isNoDataResponse(message?: string, statusCode?: number): boolean {
        const normalizedMessage = (message || '').toLowerCase();
        return statusCode === 404 || normalizedMessage.includes('không tìm thấy');
    }

    private createEmptyPageInfo(page: number, size: number): PageInfo {
        return {
            totalElements: 0,
            totalPages: 0,
            size,
            number: page,
            first: true,
            last: true,
            numberOfElements: 0,
            empty: true,
        };
    }

    editLegalArticle$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editLegalArticle),
            concatMap(({ payload }) =>
                this.legalDocService.editLegalArticle(payload).pipe(
                    map((response) => LegalDocMgmtActions.editLegalArticleSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editLegalArticleFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editLegalDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editLegalDocument),
            concatMap(({ payload }) =>
                this.legalDocService.editLegalDocument(payload).pipe(
                    map((response) => LegalDocMgmtActions.editLegalDocumentSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editLegalDocumentFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editLegalClause$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editLegalClause),
            concatMap(({ payload }) =>
                this.legalDocService.editLegalClause(payload).pipe(
                    map((response) => LegalDocMgmtActions.editLegalClauseSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editLegalClauseFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editLegalSection$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editLegalSection),
            concatMap(({ payload }) =>
                this.legalDocService.editLegalSection(payload).pipe(
                    map((response) => LegalDocMgmtActions.editLegalSectionSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editLegalSectionFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editLegalChapter$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editLegalChapter),
            concatMap(({ payload }) =>
                this.legalDocService.editLegalChapter(payload).pipe(
                    map((response) => LegalDocMgmtActions.editLegalChapterSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editLegalChapterFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListClauseByArticle$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListClauseByArticle),
            concatMap(({ payload }) =>
                this.legalDocService.editListClauseByArticle(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListClauseByArticleSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListClauseByArticleFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListArticleBySection$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListArticleBySection),
            concatMap(({ payload }) =>
                this.legalDocService.editListArticleBySection(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListArticleBySectionSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListArticleBySectionFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListArticleByChapter$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListArticleByChapter),
            concatMap(({ payload }) =>
                this.legalDocService.editListArticleByChapter(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListArticleByChapterSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListArticleByChapterFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListArticleByDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListArticleByDocument),
            concatMap(({ payload }) =>
                this.legalDocService.editListArticleByDocument(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListArticleByDocumentSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListArticleByDocumentFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListSectionByChapter$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListSectionByChapter),
            concatMap(({ payload }) =>
                this.legalDocService.editListSectionByChapter(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListSectionByChapterSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListSectionByChapterFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    editListChapterByDocument$ = createEffect(() =>
        this.actions$.pipe(
            ofType(LegalDocMgmtActions.editListChapterByDocument),
            concatMap(({ payload }) =>
                this.legalDocService.editListChapterByDocument(payload).pipe(
                    map((response) => LegalDocMgmtActions.editListChapterByDocumentSuccess({ response })),
                    catchError((error) =>
                        of(LegalDocMgmtActions.editListChapterByDocumentFailure({ error: this.getErrorMessage(error) }))
                    )
                )
            )
        )
    );

    private getErrorMessage(error: unknown): string {
        const errorObj = error as { error?: { message?: string } };
        return errorObj?.error?.message || "Không thể thực hiện cập nhật văn bản";
    }
}

