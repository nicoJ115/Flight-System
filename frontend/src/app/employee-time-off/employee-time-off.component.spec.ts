import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeTimeOffComponent } from './employee-time-off.component';

describe('EmployeeTimeOffComponent', () => {
  let component: EmployeeTimeOffComponent;
  let fixture: ComponentFixture<EmployeeTimeOffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeTimeOffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeTimeOffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
