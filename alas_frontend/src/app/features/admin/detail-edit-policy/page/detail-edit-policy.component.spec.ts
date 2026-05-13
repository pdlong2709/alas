import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailEditPolicyComponent } from './detail-edit-policy.component';

describe('DetailEditPolicyComponent', () => {
  let component: DetailEditPolicyComponent;
  let fixture: ComponentFixture<DetailEditPolicyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailEditPolicyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailEditPolicyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
