import { TestBed } from '@angular/core/testing';

import { CoursegradeService } from './coursegrade.service';

describe('CoursegradeService', () => {
  let service: CoursegradeService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CoursegradeService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
