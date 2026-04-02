import { Component, inject } from "@angular/core";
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
export class HomePageComponent {
  searchForm: FormGroup;
  flights: Flight[] = [];
  hasSearched: boolean = false;

  private router = inject(Router);
  private flightService = inject(FlightService);
  private fb = inject(FormBuilder);

  constructor() {
    this.searchForm = this.fb.group({
      origin: ["", Validators.required],
      destination: ["", Validators.required],
    });
  }

  navToLogin() {
    this.router.navigate(["/login"]);
  }

  onSearch() {
    if (this.searchForm.valid) {
      this.hasSearched = true;
      const origin = (this.searchForm.value.origin || "").toLowerCase();
      const destination = (
        this.searchForm.value.destination || ""
      ).toLowerCase();
      this.flightService.getAll().subscribe((res) => {
        this.flights = res.filter(
          (f) =>
            f.status === "scheduled" &&
            (f.origin || "").toLowerCase() === origin &&
            (f.destination || "").toLowerCase() === destination,
        );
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
