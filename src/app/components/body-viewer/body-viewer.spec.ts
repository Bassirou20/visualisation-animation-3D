import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BodyViewer } from './body-viewer';

describe('BodyViewer', () => {
  let component: BodyViewer;
  let fixture: ComponentFixture<BodyViewer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BodyViewer]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BodyViewer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
