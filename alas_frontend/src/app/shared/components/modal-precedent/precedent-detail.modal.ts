import { Component, Inject, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { LucideAngularModule, LucideIconProvider, LUCIDE_ICONS, X, Scale, Calendar, FileText, Gavel, Printer } from 'lucide-angular';
import { 
  selectPrecedent,  
  selectPrecedentDetail,
  selectPrecedentLoading 
} from '@features/guest/legal-scenario/store/legal-situation.selector';
import * as LegalSituationActions from '@features/guest/legal-scenario/store/legal-situation.action';

@Component({
  selector: 'app-precedent-detail-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, LucideAngularModule],
  templateUrl: './precedent-detail.modal.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        X,
        Scale,
        Calendar,
        FileText,
        Gavel,
        Printer
      }),
    },
  ],
})
export class PrecedentDetailModalComponent implements OnInit, OnDestroy {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  precedent$: Observable<any>;
  loading$: Observable<boolean>;
  isHeaderCollapsed = false;
  private scrollThreshold = 50;
  private destroy$ = new Subject<void>();

  constructor(
    public dialogRef: MatDialogRef<PrecedentDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private store: Store
  ) {
    this.precedent$ = this.store.select(selectPrecedentDetail);
    this.loading$ = this.store.select(selectPrecedentLoading);
  }

  ngOnInit(): void {
    // Load precedent detail nếu có ID
    if (this.data?.id) {
      this.store.dispatch(
        LegalSituationActions.getPrecedentDetail({ id: this.data.id })
      );
    }

    setTimeout(() => {
      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop = 0;
      }
    }, 0);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onScroll(): void {
    if (this.scrollContainer) {
      const scrollTop = this.scrollContainer.nativeElement.scrollTop;
      this.isHeaderCollapsed = scrollTop > this.scrollThreshold;
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }

  printPrecedent(): void {
    window.print();
  }

  getCourtLevelText(level: string): string {
    const levels: { [key: string]: string } = {
      'SUPREME': 'Tối cao',
      'APPEAL': 'Phúc thẩm',
      'FIRST_INSTANCE': 'Sơ thẩm'
    };
    return levels[level] || level;
  }
}