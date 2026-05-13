import { Component, Inject, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { LucideAngularModule, LucideIconProvider, LUCIDE_ICONS, X, ExternalLink, Download } from 'lucide-angular';

@Component({
  selector: 'app-legal-scenario-detail-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, LucideAngularModule],
  templateUrl: './legal-scenario-detail.modal.html',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        X,
        ExternalLink,
        Download,
      }),
    },
  ],
})
export class LegalScenarioDetailModalComponent implements OnInit {
  @ViewChild('scrollContainer') scrollContainer!: ElementRef;
  
  scenario: any;
  isAdminView = false;

  constructor(
    public dialogRef: MatDialogRef<LegalScenarioDetailModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private router: Router
  ) {
    this.scenario = data;
    this.isAdminView = !!data?.isAdminView;
    console.log('Scenario data:', this.scenario); // Debug: kiểm tra dữ liệu
  }

  ngOnInit(): void {
    setTimeout(() => {
      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop = 0;
      }
    }, 0);
  }

  onClose(): void {
    this.dialogRef.close();
  }

  getCategoryColor(category: string): string {
    const colors: { [key: string]: string } = {
      'LABOR': 'from-blue-500 to-blue-600',
      'CIVIL': 'from-green-500 to-green-600',
      'CRIMINAL': 'from-red-500 to-red-600',
      'ADMINISTRATIVE': 'from-yellow-500 to-yellow-600',
      'COMMERCIAL': 'from-purple-500 to-purple-600',
    };
    return colors[category] || 'from-gray-500 to-gray-600';
  }

  viewLawDetail(law: any): void {
    if (this.isAdminView) {
      return;
    }

    if (law.documentId) {
      this.dialogRef.close();
      this.router.navigate(['/legalDocumentDetail', law.documentId]);
    }
  }
}