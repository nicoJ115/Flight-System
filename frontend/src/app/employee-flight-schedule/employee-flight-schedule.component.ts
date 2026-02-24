import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-employee-flight-schedule',
  imports: [],
  templateUrl: './employee-flight-schedule.component.html',
  styleUrl: './employee-flight-schedule.component.css'
})
export class EmployeeFlightScheduleComponent {
  constructor(private router: Router) { }

  back(): void {
    this.router.navigate(["/crew"]);
  }

}
