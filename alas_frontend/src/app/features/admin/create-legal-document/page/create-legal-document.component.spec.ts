import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateLegalDocumentComponent } from './create-legal-document.component';

describe('CreateLegalDocumentComponent', () => {
  let component: CreateLegalDocumentComponent;
  let fixture: ComponentFixture<CreateLegalDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CreateLegalDocumentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateLegalDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
