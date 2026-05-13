import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreatePrecedentComponent } from './create-precedent.component';

describe('CreatePrecedentComponent', () => {
  let component: CreatePrecedentComponent;
  let fixture: ComponentFixture<CreatePrecedentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreatePrecedentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreatePrecedentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
