import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LegalScenarioManagementComponent } from './legal-scenario-management.component';

describe('LegalScenarioManagementComponent', () => {
  let component: LegalScenarioManagementComponent;
  let fixture: ComponentFixture<LegalScenarioManagementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LegalScenarioManagementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LegalScenarioManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
