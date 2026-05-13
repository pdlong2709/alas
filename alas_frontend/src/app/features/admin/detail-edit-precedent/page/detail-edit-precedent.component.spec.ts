import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailEditPrecedentComponent } from './detail-edit-precedent.component';

describe('DetailEditPrecedentComponent', () => {
  let component: DetailEditPrecedentComponent;
  let fixture: ComponentFixture<DetailEditPrecedentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailEditPrecedentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailEditPrecedentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
