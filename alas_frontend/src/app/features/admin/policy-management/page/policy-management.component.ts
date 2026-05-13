import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  LUCIDE_ICONS,
  LucideIconProvider,
  Shield,
  RefreshCw,
  Home,
  Plus,
  FileText,
  Clock3,
  Trash2,
  BadgeCheck,
  Search,
  Eye,
  Upload,
} from 'lucide-angular';
import { TableColumn, TableComponent } from '@shared/components/table/table.component';
import { PaginationComponent } from '@shared/components/pagination/pagination.component';
import { PageInfo } from '@shared/models/api-response.model';
import { Store } from '@ngrx/store';
import { PolicyStatus } from '@shared/enums/policy.enum';
import { DeletePrivacyPolicyRequest, DeleteTermOfServiceRequest, FilterPolicyAdminRequest, PrivacyPolicyPagingResponse, PrivacyPolicyStatisticResponse, PublishPrivacyPolicyRequest, PublishTermOfServiceRequest, TermOfServicePagingResponse, TermOfServiceStatisticResponse } from '@features/models/privacy-policy.model';
import { debounceTime, Subject, take, takeUntil } from 'rxjs';
import * as PolicyManagementActions from '../store/policy-management.action';
import * as PolicyManagementSelector from '../store/policy-management.selector';
import { CustomDropdownComponent } from '@shared/components/dropdown/dropdown.component';
import { ConfirmationModalComponent, ConfirmModalConfig } from '@shared/components/confirmation-modal/confirmation-modal.component';

type PolicyTab = 'PRIVACY_POLICY' | 'TERM_OF_SERVICE';

@Component({
  selector: 'app-policy-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    TableComponent,
    PaginationComponent,
    ReactiveFormsModule,
    CustomDropdownComponent,
    ConfirmationModalComponent,
  ],
  templateUrl: './policy-management.component.html',
  styleUrl: './policy-management.component.scss',
  providers: [
    {
      provide: LUCIDE_ICONS,
      useValue: new LucideIconProvider({
        Shield,
        RefreshCw,
        Home,
        Plus,
        FileText,
        Clock3,
        Trash2,
        BadgeCheck,
        Search,
        Eye,
        Upload,
      }),
    },
  ],
})
export class PolicyManagementComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private destroy$ = new Subject<void>();

  // select data
  privacyPolicies: PrivacyPolicyPagingResponse[] = [];
  privacyPolicyStatistics: PrivacyPolicyStatisticResponse | null = null;

  termsOfService: TermOfServicePagingResponse[] = [];
  termsOfServiceStatistics: TermOfServiceStatisticResponse | null = null;

  pageInfo: PageInfo | undefined;

  readonly defaultPolicyStatuslabel = 'Tất cả trạng thái';

  // logic data
  activeTab: PolicyTab = 'PRIVACY_POLICY';
  currentPage = 1;
  pageSize = 5;

  // filter
  privacyPolicyFilterForm = this.fb.group({
    searchTerm: [''],
    status: [''],
    effectiveFrom: [''],
    effectiveTo: [''],
    version: [''],
  });
  privacyPolicySelectedStatus: string = this.defaultPolicyStatuslabel;

  termsOfServiceFilterForm = this.fb.group({
    searchTerm: [''],
    status: [''],
    effectiveFrom: [''],
    effectiveTo: [''],
    version: [''],
  });
  termsOfServiceSelectedStatus: string = this.defaultPolicyStatuslabel;

  isFiltering = false;

  showPublishModal = false;
  showDeleteModal = false;
  policyForAction: PrivacyPolicyPagingResponse | TermOfServicePagingResponse | null = null;

  policyStatusOptions = [
    { value: '', label: this.defaultPolicyStatuslabel },
    { value: PolicyStatus.ACTIVE, label: 'Đang áp dụng' },
    { value: PolicyStatus.DRAFT, label: 'Bản nháp' },
    { value: PolicyStatus.EXPIRED, label: 'Hết hạn' },
    { value: PolicyStatus.DELETED, label: 'Đã xóa' },
  ]

  readonly tableColumns: TableColumn[] = [
    { name: 'Tiêu đề', field: 'title', type: 'text', class: 'sticky-col-left sticky-col-left-1 min-w-[250px]' },
    { name: 'Phiên bản', field: 'version', type: 'text', class: 'min-w-[120px]' },
    { name: 'Ngày hiệu lực', field: 'effectiveFrom', type: 'date', format: 'dd/MM/yyyy', class: 'min-w-[130px]' },
    { name: 'Người tạo', field: 'createdBy', type: 'text', class: 'min-w-[170px]' },
    { name: 'Người cập nhật', field: 'updatedBy', type: 'text', class: 'min-w-[170px]' },
    { name: 'Trạng thái', field: 'status', type: 'custom', class: 'min-w-[130px]' },
    { name: 'Cập nhật lúc', field: 'updatedAt', type: 'date', format: 'dd/MM/yyyy', class: 'min-w-[130px]' },
    { name: 'Thao tác', field: 'actions', type: 'custom', class: 'sticky-col-right min-w-[120px]' },
  ];

  ngOnInit(): void {
    // privacy policy
    this.store.select(PolicyManagementSelector.selectPrivacyPolicies).pipe(
      takeUntil(this.destroy$)
    ).subscribe((privacyPolicies) => {
      this.privacyPolicies = privacyPolicies;
    });

    this.store.select(PolicyManagementSelector.selectPrivacyPolicyStatistics).pipe(
      takeUntil(this.destroy$)
    ).subscribe((statistics) => {
      this.privacyPolicyStatistics = statistics;
    });

    // terms of service
    this.store.select(PolicyManagementSelector.selectTermsOfService).pipe(
      takeUntil(this.destroy$)
    ).subscribe((termsOfService) => {
      this.termsOfService = termsOfService;
    });

    this.store.select(PolicyManagementSelector.selectTermsOfServiceStatistics).pipe(
      takeUntil(this.destroy$)
    ).subscribe((statistics) => {
      this.termsOfServiceStatistics = statistics;
    });

    // page info
    this.store.select(PolicyManagementSelector.selectPageInfo).pipe(
      takeUntil(this.destroy$)
    ).subscribe((pageInfo) => {
      this.pageInfo = pageInfo;
    });

    // filter
    this.privacyPolicyFilterForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(200)
    ).subscribe(() => {
      this.currentPage = 1;
      this.updateIsFiltering();
      this.filterPolicies();
    });

    this.termsOfServiceFilterForm.valueChanges.pipe(
      takeUntil(this.destroy$),
      debounceTime(200)
    ).subscribe(() => {
      this.currentPage = 1;
      this.updateIsFiltering();
      this.filterPolicies();
    });

    // call api
    this.updateIsFiltering();
    this.filterPolicies();
    this.getStatistics();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setActiveTab(tab: PolicyTab): void {
    this.activeTab = tab;
    this.currentPage = 1;
    this.updateIsFiltering();
    this.filterPolicies();
    this.getStatistics();
  }

  clearFilters(): void {
    if (this.activeTab === 'PRIVACY_POLICY') {
      this.privacyPolicyFilterForm.reset({
        searchTerm: '',
        status: '',
        effectiveFrom: '',
        effectiveTo: '',
        version: '',
      });
      this.privacyPolicySelectedStatus = this.defaultPolicyStatuslabel;
    } else {
      this.termsOfServiceFilterForm.reset({
        searchTerm: '',
        status: '',
        effectiveFrom: '',
        effectiveTo: '',
        version: '',
      });
      this.termsOfServiceSelectedStatus = this.defaultPolicyStatuslabel;
    }
    this.currentPage = 1;
    this.updateIsFiltering();
  }

  // filter action
  filterPolicies(): void {
    const payload: FilterPolicyAdminRequest = {
      title: this.getFormValue('searchTerm'),
      effectiveFrom: this.getFormValue('effectiveFrom'),
      effectiveTo: this.getFormValue('effectiveTo'),
      policyStatus: this.getFormValue('status') as PolicyStatus,
      version: this.getFormValue('version'),
      createdBy: null,
      updatedBy: null,
      page: this.currentPage - 1,
      size: this.pageSize,
    }
    if (this.activeTab == 'PRIVACY_POLICY') {
      this.store.dispatch(PolicyManagementActions.filterPrivacyPolicy({ payload }));
    } else {
      this.store.dispatch(PolicyManagementActions.filterTermsOfService({ payload }));
    }
  }

  getStatistics(): void {
    if (this.activeTab == 'PRIVACY_POLICY') {
      this.store.dispatch(PolicyManagementActions.getPrivacyPolicyStatistics());
    } else {
      this.store.dispatch(PolicyManagementActions.getTermsOfServiceStatistics());
    }
  }

  getFormValue(controlName: string): string | null {
    if (this.activeTab === 'PRIVACY_POLICY') {
      const value = this.privacyPolicyFilterForm.get(controlName)?.value;
      return value && value.trim() !== '' ? value : null;
    } else {
      const value = this.termsOfServiceFilterForm.get(controlName)?.value;
      return value && value.trim() !== '' ? value : null;
    }
  }

  onStatusChange(event: { label: string; value: string }): void {
    if (this.activeTab === 'PRIVACY_POLICY') {
      this.privacyPolicySelectedStatus = event.label;
      this.privacyPolicyFilterForm.get('status')?.setValue(event.value);
    } else {
      this.termsOfServiceSelectedStatus = event.label;
      this.termsOfServiceFilterForm.get('status')?.setValue(event.value);
    }
  }

  get getActiveTab(): boolean {
    return this.activeTab === 'PRIVACY_POLICY';
  }

  get publishModalConfig(): ConfirmModalConfig {
    return {
      type: 'success',
      icon: 'upload',
      title: 'Đăng tải chính sách',
      message: 'Bạn có chắc chắn muốn đăng tải chính sách này không?',
      confirmText: 'Đăng tải',
      cancelText: 'Hủy',
    };
  }

  get deleteModalConfig(): ConfirmModalConfig {
    return {
      type: 'danger',
      icon: 'trash-2',
      title: 'Xóa chính sách',
      message: 'Bạn có chắc chắn muốn xóa chính sách này không?',
      confirmText: 'Xóa',
      cancelText: 'Hủy',
    };
  }

  private updateIsFiltering(): void {
    this.isFiltering = this.getFormValue('searchTerm') !== null ||
      this.getFormValue('status') !== null ||
      this.getFormValue('effectiveFrom') !== null ||
      this.getFormValue('effectiveTo') !== null ||
      this.getFormValue('version') !== null;
  }

  getStatusLabel(status: PolicyStatus): string {
    const map: Record<PolicyStatus, string> = {
      ACTIVE: 'Đang áp dụng',
      DRAFT: 'Bản nháp',
      EXPIRED: 'Hết hạn',
      DELETED: 'Đã xóa',
    };
    return map[status];
  }

  getStatusClass(status: PolicyStatus): string {
    const map: Record<PolicyStatus, string> = {
      ACTIVE: 'bg-green-50 text-green-700 border-green-200',
      DRAFT: 'bg-blue-50 text-blue-700 border-blue-200',
      EXPIRED: 'bg-amber-50 text-amber-700 border-amber-200',
      DELETED: 'bg-red-50 text-red-700 border-red-200',
    };
    return map[status];
  }

  goToHome(): void {
    this.router.navigate(['/admin/dashboard']);
  }

  refreshPolicies(): void {
    this.filterPolicies();
    this.getStatistics();
  }

  createPolicy(): void {
    this.router.navigate(['/admin/create-policy']);
  }

  deletePolicy(policy: PrivacyPolicyPagingResponse | TermOfServicePagingResponse): void {
    this.policyForAction = policy;
    this.showDeleteModal = true;
  }

  publishPolicy(policy: PrivacyPolicyPagingResponse | TermOfServicePagingResponse): void {
    this.policyForAction = policy;
    this.showPublishModal = true;
  }

  confirmPublishPolicy(): void {
    if (!this.policyForAction) return;
    if (this.activeTab === 'PRIVACY_POLICY') {
      const payload: PublishPrivacyPolicyRequest = {
        privacyPolicyId: this.policyForAction.id,
      }
      this.store.dispatch(PolicyManagementActions.publishPrivacyPolicy({ payload: payload }));
    } else {
      const payload: PublishTermOfServiceRequest = {
        termOfServiceId: this.policyForAction.id,
      }
      this.store.dispatch(PolicyManagementActions.publishTermsOfService({ payload: payload }));
    }
    this.closePublishModal();
  }

  confirmDeletePolicy(): void {
    if (!this.policyForAction) return;
    if (this.activeTab === 'PRIVACY_POLICY') {
      const payload: DeletePrivacyPolicyRequest = {
        privacyPolicyId: this.policyForAction.id,
      }
      this.store.dispatch(PolicyManagementActions.deletePrivacyPolicy({ payload: payload }));
    } else {
      const payload: DeleteTermOfServiceRequest = {
        termOfServiceId: this.policyForAction.id,
      }
      this.store.dispatch(PolicyManagementActions.deleteTermsOfService({ payload: payload }));
    }
    this.closeDeleteModal();
  }

  closePublishModal(): void {
    this.showPublishModal = false;
    this.policyForAction = null;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.policyForAction = null;
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= (this.pageInfo?.totalPages ?? 1)) {
      this.currentPage = page;
      this.filterPolicies();
    }
  }

  viewPolicy(policy: PrivacyPolicyPagingResponse | TermOfServicePagingResponse): void {
    const policyType = this.activeTab === 'PRIVACY_POLICY' ? 'privacy-policy' : 'term-of-service';
    this.router.navigate(['/admin/policy', policyType, policy.id]);
  }

}
