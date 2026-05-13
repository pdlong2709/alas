import { inject, Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of } from 'rxjs';

import * as LegalScenarioForm from './legal-scenario-form.action';
import { LegalReferenceService } from '@features/expert/service/legal-reference.service';

@Injectable()
export class LegalScenarioFormEffects {
    action$ = inject(Actions);

    constructor(
        private legalReferenceService: LegalReferenceService
    ) { }

    private getReadableErrorMessage(error: HttpErrorResponse | Error, notFoundMessage: string, fallbackMessage: string): string {
        if (error instanceof HttpErrorResponse) {
            if (error.status === 404) {
                return notFoundMessage;
            }

            return error.error?.message || fallbackMessage;
        }

        return error.message || fallbackMessage;
    }

    loadLegalDocuments$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadLegalDocuments),
            exhaustMap((action) =>
                this.legalReferenceService
                    .findAllLegalDocumentByStatus({ status: action.payload.status })
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS' && response.data) {
                                return LegalScenarioForm.loadLegalDocumentsSuccess({ documents: response.data });
                            }
                            throw new Error(response.message || 'Không thể tải văn bản pháp luật');
                        }
                        ),
                        catchError((error) => {
                            console.error('Load legal documents error:', error);
                            return of(
                                LegalScenarioForm.loadLegalDocumentsFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Hiện chưa có văn bản pháp luật nào khả dụng.',
                                        'Không thể tải văn bản pháp luật'
                                    ),
                                })
                            );
                        }
                        )
                    )
            )
        )
    );
    loadChaptersByDocument$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadChaptersByDocument),
            exhaustMap((action) =>
                this.legalReferenceService
                    .getAllChaptersByDocument(action.payload)
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS' && response.data) {
                                return LegalScenarioForm.loadChaptersByDocumentSuccess({ chapters: response.data });
                            }
                            throw new Error(response.message || 'Không thể tải chương của văn bản');
                        }),
                        catchError((error) => {
                            console.error('Load chapters by document error:', error);
                            return of(
                                LegalScenarioForm.loadChaptersByDocumentFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Văn bản này hiện chưa có chương nào.',
                                        'Không thể tải chương của văn bản'
                                    ),
                                })
                            );
                        })
                    )
            )
        )
    );

    loadSectionsByChapter$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadSectionsByChapter),
            exhaustMap((action) =>
                this.legalReferenceService
                    .getAllSectionsByChapter(action.payload)
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS') {
                                // Backend may return null when a chapter has no sections.
                                return LegalScenarioForm.loadSectionsByChapterSuccess({ sections: response.data || [] });
                            }
                            throw new Error('Không thể tải mục của chương');
                        }),
                        catchError((error) => {
                            console.error('Load sections by chapter error:', error);
                            return of(
                                LegalScenarioForm.loadSectionsByChapterFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Chương này hiện chưa có mục nào.',
                                        'Không thể tải mục của chương'
                                    ),
                                })
                            );
                        })
                    )
            )
        )
    );

    loadArticlesBySection$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadArticlesBySection),
            exhaustMap((action) =>
                this.legalReferenceService
                    .getAllArticlesBySection(action.payload)
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS' && response.data) {
                                return LegalScenarioForm.loadArticlesBySectionSuccess({ articles: response.data });
                            }
                            throw new Error('Không thể tải điều của mục');
                        }),
                        catchError((error) => {
                            console.error('Load articles by section error:', error);
                            return of(
                                LegalScenarioForm.loadArticlesBySectionFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Mục này hiện chưa có điều nào.',
                                        'Không thể tải điều của mục'
                                    ),
                                })
                            );
                        })
                    )
            )
        )
    );

    loadClausesByArticle$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadClausesByArticle),
            exhaustMap((action) =>
                this.legalReferenceService
                    .getAllClausesByArticle(action.payload)
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS' && response.data) {
                                return LegalScenarioForm.loadClausesByArticleSuccess({ clauses: response.data });
                            }
                            throw new Error(response.message || 'Không thể tải khoản của điều');
                        }),
                        catchError((error) => {
                            console.error('Load clauses by article error:', error);
                            return of(
                                LegalScenarioForm.loadClausesByArticleFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Điều này hiện chưa có khoản nào.',
                                        'Không thể tải khoản của điều'
                                    ),
                                })
                            );
                        })
                    )
            )
        )
    );

    loadArticlesByDocument$ = createEffect(() =>
        this.action$.pipe(
            ofType(LegalScenarioForm.loadArticlesByDocument),
            exhaustMap((action) =>
                this.legalReferenceService
                    .getAllArticleByDocument(action.payload)
                    .pipe(
                        map((response) => {
                            if (response.status === 'SUCCESS' && response.data) {
                                return LegalScenarioForm.loadArticlesByDocumentSuccess({ articles: response.data });
                            }
                            throw new Error(response.message || 'Không thể tải điều của văn bản');
                        }),
                        catchError((error) => {
                            console.error('Load articles by document error:', error);
                            return of(
                                LegalScenarioForm.loadArticlesByDocumentFailure({
                                    error: this.getReadableErrorMessage(
                                        error,
                                        'Văn bản này hiện chưa có điều nào.',
                                        'Không thể tải điều của văn bản'
                                    ),
                                })
                            );
                        })
                    )
            )
        )
    );

}