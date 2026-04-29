import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { RouterLink } from "@angular/router";
import { StaffAssignment, Flight, User } from "../models";
import { StaffService } from "../services/staff.service";
import { FlightService } from "../services/flight.service";
import { Observable } from "rxjs";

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
  staffAssignments: any;
  StaffService= inject(StaffService);
  flights: Flight[] = [];
  crewFlight: any;
  currentUser: User | null = null;

  constructor(private router: Router, private staffService: StaffService, private flightService: FlightService) { }

  async ngOnInit() {
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    if (this.currentUser != null){
      this.staffService.getAssignmentsByStaff(this.currentUser.id).subscribe(async (assignments) => {
      this.staffAssignments = assignments;
      console.log(this.staffAssignments); // log inside subscribe to see the data
      this.flights = (
        await Promise.all(
          assignments.map(a => this.flightService.getById(a.flightId))
        )
      ).filter(f => f !== null) as Flight[];
      console.log(this.flights)
      });
      // for(var i =0; i<this.staffAssignments.length;i ++){
      //   this.flightService.getById(this.staffAssignments.flightId).subscribe((flight) => {
      //     this.property = arg
      //   });
        
      // }


    }
    // console.log(this.currentUser)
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
        .map((a: { flightId: string; role: any; }) => {
          const flight = this.flights.find((f) => f.id === a.flightId);
          if (!flight) return null;
          const dep = new Date((flight.departureTime as any).seconds * 1000);
          const arr = new Date((flight.arrivalTime as any).seconds * 1000);
          if (
            dep.getFullYear() === year &&
            dep.getMonth() === month &&
            dep.getDate() === d
          ) {
            return { flightNumber: flight.flightNumber, role: a.role, departureTime: dep, arrivalTime: arr };
          }
          return null;
        })
        .filter(Boolean);
      // console.log(assignments)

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
