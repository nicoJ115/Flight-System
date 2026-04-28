import { Component, inject, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
} from "@angular/forms";
import { FlightService } from "../services/flight.service";
import { Flight } from "../models";

@Component({
  selector: "app-home-page",
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./home-page.component.html",
  styleUrl: "./home-page.component.css",
})
export class HomePageComponent implements OnInit {
  searchForm: FormGroup;
  flights: Flight[] = [];
  topFlights: Flight[] = [];
  hasSearched: boolean = false;
  allScheduledFlights: Flight[] = [];

  private router = inject(Router);
  private flightService = inject(FlightService);
  private fb = inject(FormBuilder);

  constructor() {
    this.searchForm = this.fb.group(
      {
        origin: [""],
        destination: [""],
      },
      {
        validators: (control) => {
          const origin = (control.get("origin")?.value || "").trim();
          const destination = (control.get("destination")?.value || "").trim();
          return origin || destination ? null : { atLeastOneRequired: true };
        },
      },
    );
  }

  navToLogin() {
    this.router.navigate(["/login"]);
  }

<<<<<<< HEAD
<<<<<<< HEAD
  ngOnInit() {
    this.flightService.getByStatus("scheduled").subscribe((res) => {
      const now = new Date();
      this.flightService.refreshCompletedStatuses();

      this.allScheduledFlights = res.map((f) => {
        // Convert Firebase Timestamp to JS Date for Angular DatePipe
        if ((f.departureTime as any)?.toDate) {
          f.departureTime = (f.departureTime as any).toDate();
        } else if ((f.departureTime as any)?.seconds) {
          f.departureTime = new Date((f.departureTime as any).seconds * 1000);
        } else {
          f.departureTime = new Date(f.departureTime);
        }
        return f;
      }).filter((f) => {
        return f.availableSeats > 0 && f.departureTime > now;
      });
      
      this.loadTopFlights();
      
      // If the user already searched, re-apply the filter when data updates
      if (this.hasSearched) {
        if (this.searchForm.valid && (this.searchForm.value.origin || this.searchForm.value.destination)) {
          this.applySearchFilter();
        } else {
          // They clicked "View All"
          this.flights = this.allScheduledFlights;
        }
      }
    });
=======
=======
>>>>>>> bc77e3d3f345ba5ad4f413edea780b4a360a6f41
  async ngOnInit() {
    await this.flightService.refreshCompletedStatuses();
    this.loadTopFlights();
>>>>>>> 039d9d9 (Fixed admin update issues and added auto-refresh for completed flight statuses on the home page.)
  }


  loadTopFlights() {
    this.topFlights = this.allScheduledFlights
      .filter((f) => f.availableSeats > 0)
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
  }

  clearSearch() {
    this.hasSearched = false;
    this.flights = [];
    this.searchForm.reset({ origin: "", destination: "" });
  }

  getCityImage(city: string): string {
    const seed = encodeURIComponent(city || "city");
    return `https://picsum.photos/seed/${seed}/800/600`;
  }

  onSearch() {
    if (this.searchForm.valid) {
      this.hasSearched = true;
      this.applySearchFilter();
    }
  }

  applySearchFilter() {
    const origin = (this.searchForm.value.origin || "").trim().toLowerCase();
    const destination = (this.searchForm.value.destination || "")
      .trim()
      .toLowerCase();
      
    this.flights = this.allScheduledFlights.filter((f) => {
      const matchOrigin = origin
        ? (f.origin || "").trim().toLowerCase().includes(origin)
        : true;
      const matchDest = destination
        ? (f.destination || "").trim().toLowerCase().includes(destination)
        : true;
      return matchOrigin && matchDest;
    });
  }

  viewAllFlights() {
    this.hasSearched = true;
    this.flights = this.allScheduledFlights;
  }
}
