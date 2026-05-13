import { DatePipe, NgClass, NgTemplateOutlet } from '@angular/common';
import { Component, ContentChild, EventEmitter, Input, Output, TemplateRef } from '@angular/core';
import { ArrowDownFromLine, Calendar, CheckCircle, Database, Download, Edit2, Eye, LUCIDE_ICONS, LucideAngularModule, LucideIconProvider, Mail, Phone, ShieldAlert, ShieldCheck, Trash2, Upload, User, UserCheck, UserX, XCircle } from 'lucide-angular';

export interface TableColumn {
  name: string;
  field: string;        // mapper to data field
  class?: string;       // css class for th/td
  type: 'text' | 'custom' | 'date'; // 'text' = plain text, 'custom' = use ng-template
  format?: string;     // optional date format (e.g. 'dd/MM/yyyy') if type is 'date'
  icon?: string | null;   // optional icon name from lucide-angular
}

@Component({
  selector: 'app-table',
  imports: [
    LucideAngularModule,
    NgClass,
    NgTemplateOutlet,
    DatePipe
  ],
  templateUrl: './table.component.html',
  styleUrl: './table.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Database, Eye, ShieldCheck, ShieldAlert, CheckCircle,
        XCircle, User, Phone, Mail, Calendar, Edit2, UserX, UserCheck,
        Upload, Trash2, Download, ArrowDownFromLine
      }),
    },
  ],
})
export class TableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() data: any[] = [];
  @Input() currentPage: number = 1;
  @Input() pageSize: number = 5;
  @Input() totalPages: number = 5;
  @Input() enableStickyColumns: boolean = false;
  @Input() stickyIndexColumn: boolean = false;
  @Input() emptyIcon: string = 'database';
  @Input() emptyTitle: string = 'Không có dữ liệu';
  @Input() emptyMessage: string = 'Không tìm thấy bản ghi nào phù hợp.';
  @ContentChild('customCell') customCellTemplate!: TemplateRef<any>;

  @Output() actionClick = new EventEmitter<{ action: string, row: any }>();
}
