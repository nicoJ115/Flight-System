import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { RouterLink } from "@angular/router";
import { StaffAssignment, Flight, User } from "../models";

@Component({
  selector: "app-crew-dashboard",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./crew-dashboard.component.html",
  styleUrls: ["./crew-dashboard.component.css"],
})
export class CrewDashboardComponent {
  dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  currentDate = new Date();
  calendarDays: any[] = [];
  currentMonthLabel = "";
  // Mock data
  staffAssignments: StaffAssignment[] = [];
  flights: Flight[] = [];
  currentUser: User | null = null;

  constructor(private router: Router) { }

  ngOnInit() {
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.buildCalendar();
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

  buildCalendar() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();

    this.currentMonthLabel = this.currentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    this.calendarDays = [];

    // Empty slots before the 1st
    for (let i = 0; i < firstDay; i++) {
      this.calendarDays.push(null);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const cellDate = new Date(year, month, d);

      // Find assignments whose flight departs on this day
      const assignments = this.staffAssignments
        .map((a) => {
          const flight = this.flights.find((f) => f.id === a.flightId);
          if (!flight) return null;
          const dep = new Date(flight.departureTime);
          if (
            dep.getFullYear() === year &&
            dep.getMonth() === month &&
            dep.getDate() === d
          ) {
            return { flightNumber: flight.flightNumber, role: a.role };
          }
          return null;
        })
        .filter(Boolean);

      this.calendarDays.push({
        date: d,
        isToday: cellDate.toDateString() === today.toDateString(),
        assignments,
      });
    }
  }

  prevMonth() {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() - 1,
      1,
    );
    this.buildCalendar();
  }

  nextMonth() {
    this.currentDate = new Date(
      this.currentDate.getFullYear(),
      this.currentDate.getMonth() + 1,
      1,
    );
    this.buildCalendar();
  }
}
