import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-crew-dashboard",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./crew-dashboard.component.html",
  styleUrls: ["./crew-dashboard.component.css"],
})
export class CrewDashboardComponent {
  constructor(private router: Router) {}

  flightScheduled(): void {
    this.router.navigate(["/crew/flight-schedule"]);
  }
  Timeoff(): void {
    this.router.navigate(["/crew/time-off"]);
  }

  logout(): void {
    this.router.navigate(["/"]);
  }

  dashboard(): void {
    this.router.navigate(["/crew"]);
  }
}
