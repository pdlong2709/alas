import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegalDocumentManagementComponent } from './legal-document-management.component';

describe('LegalDocumentManagementComponent', () => {
  let component: LegalDocumentManagementComponent;
  let fixture: ComponentFixture<LegalDocumentManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalDocumentManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LegalDocumentManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
