import { Component } from "@angular/core";
import { Router } from "@angular/router";

@Component({
  selector: "app-employee-time-off",
  imports: [],
  templateUrl: "./employee-time-off.component.html",
  styleUrl: "./employee-time-off.component.css",
})
export class EmployeeTimeOffComponent {
  constructor(private router: Router) {}

  back(): void {
    this.router.navigate(["/crew"]);
  }
  flightScheduled(): void {
    this.router.navigate(["/crew/flight-schedule"]);
  }
  Timeoff(): void {
    this.router.navigate(["/crew/time-off"]);
  }

  logout(): void {
    this.router.navigate(["/"]);
  }

  
}
