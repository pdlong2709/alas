import { inject } from "@angular/core";
import { ResolveFn, Router } from "@angular/router";
import { Store } from "@ngrx/store";
import * as LegalDocumentDetailActions from "../stores/legal-document-detail.action";
import * as LegalDocumentDetailSelector from "../stores/legal-document-detail.selector";
import { filter, first, tap } from "rxjs";
import { slugify } from "../../../../shared/utils/slugify.util";

export const legalDocumentDetailResolver: ResolveFn<void> = (route) => {
    const store = inject(Store);
    const router = inject(Router);

    const idSlug = route.paramMap.get('idSlug')!;
    const [id, ...slugParts] = idSlug.split('-');
    const currentSlug = slugParts.join('-');

    store.dispatch(LegalDocumentDetailActions.loadLegalDocumentDetail({ id: Number(id) }));

    // Sau khi load xong, kiểm tra slug có đúng không
    store.select(LegalDocumentDetailSelector.selectLegalDocumentDetail).pipe(
        filter(doc => doc !== null && doc.id === Number(id)),
        first(),
        tap(doc => {
            const correctSlug = slugify(doc!.title);
            if (currentSlug !== correctSlug) {
                // Redirect về URL chuẩn (SEO canonical)
                router.navigate(
                    [`/legalDocumentDetail/${id}-${correctSlug}`],
                    { replaceUrl: true }
                );
            }
        })
    ).subscribe();

    return undefined;
}