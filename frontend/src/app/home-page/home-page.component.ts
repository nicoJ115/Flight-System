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

  async ngOnInit() {
    await this.flightService.refreshCompletedStatuses();
    this.loadTopFlights();
  }

  loadTopFlights() {
    this.flightService.getAll().subscribe((res) => {
      this.topFlights = res
        .filter((f) => f.status === "scheduled" && f.availableSeats > 0)
        .sort((a, b) => a.price - b.price)
        .slice(0, 3);
    });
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
      const origin = (this.searchForm.value.origin || "").trim().toLowerCase();
      const destination = (this.searchForm.value.destination || "")
        .trim()
        .toLowerCase();
      this.flightService.getAll().subscribe((res) => {
        this.flights = res.filter((f) => {
          if (f.status !== "scheduled") return false;
          const matchOrigin = origin
            ? (f.origin || "").trim().toLowerCase().includes(origin)
            : true;
          const matchDest = destination
            ? (f.destination || "").trim().toLowerCase().includes(destination)
            : true;
          return matchOrigin && matchDest;
        });
      });
    }
  }

  viewAllFlights() {
    this.hasSearched = true;
    this.flightService.getAll().subscribe((res) => {
      this.flights = res.filter((f) => f.status === "scheduled");
    });
  }
}
