import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationPanel } from './annotation-panel';

describe('AnnotationPanel', () => {
  let component: AnnotationPanel;
  let fixture: ComponentFixture<AnnotationPanel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnnotationPanel]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnnotationPanel);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
