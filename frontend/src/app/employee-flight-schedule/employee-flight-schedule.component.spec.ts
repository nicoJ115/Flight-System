import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeFlightScheduleComponent } from './employee-flight-schedule.component';

describe('EmployeeFlightScheduleComponent', () => {
  let component: EmployeeFlightScheduleComponent;
  let fixture: ComponentFixture<EmployeeFlightScheduleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmployeeFlightScheduleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmployeeFlightScheduleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
