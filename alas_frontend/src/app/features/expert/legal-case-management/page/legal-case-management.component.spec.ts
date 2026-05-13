import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegalCaseManagementComponent } from './legal-case-management.component';

describe('LegalCaseManagementComponent', () => {
  let component: LegalCaseManagementComponent;
  let fixture: ComponentFixture<LegalCaseManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalCaseManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LegalCaseManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
