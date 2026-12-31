import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AssigncoursegradeauthComponent } from './assigncoursegradeauth.component';

describe('AssigncoursegradeauthComponent', () => {
  let component: AssigncoursegradeauthComponent;
  let fixture: ComponentFixture<AssigncoursegradeauthComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AssigncoursegradeauthComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AssigncoursegradeauthComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
