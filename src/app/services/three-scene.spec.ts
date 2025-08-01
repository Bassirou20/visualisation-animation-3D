import { TestBed } from '@angular/core/testing';

import { ThreeScene } from './three-scene';

describe('ThreeScene', () => {
  let service: ThreeScene;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ThreeScene);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
