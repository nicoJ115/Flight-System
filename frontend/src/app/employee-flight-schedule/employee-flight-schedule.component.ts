import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FlightService } from '../services/flight.service';
import { BookingService } from '../services/booking.service';
import { UserService } from '../services/user.service';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule, } from '@angular/forms';

@Component({
  selector: 'app-employee-flight-schedule',
  imports: [CommonModule,],
  templateUrl: './employee-flight-schedule.component.html',
  styleUrl: './employee-flight-schedule.component.css'
})
export class EmployeeFlightScheduleComponent {
  results: any[] = [];
  loading = false;
  error: string | null = null;
  form!: FormGroup;
  allFlights: any[] = [];
  currentUser: any = null;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private flightService: FlightService,
    private bookingService: BookingService,   // <-- add this
    private userService: UserService,

  ) { }
  ngOnInit(): void {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
    this.form = this.fb.group({
      passengers: [1, [Validators.required, Validators.min(1), Validators.max(9)]],
      cabin: ['economy', Validators.required],

      origin: [''],
      destination: [''],
      departDate: [''],
      returnDate: [''],

      legs: this.fb.array([]),
    });

    this.loadAllFlights();
  }

  dashboard(): void {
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

  formatFlightDate(value: any): string {
    if (!value) return '';

    const d = new Date(value);
    if (isNaN(d.getTime())) return '';

    return d.toISOString().slice(0, 10);
  }

  formatDateTime(value: any): string {
    if (!value) return '';

    const d = new Date(value);
    if (isNaN(d.getTime())) return '';

    return d.toLocaleString();
  }
  loadAllFlights(): void {
    this.loading = true;
    this.error = null;


    this.flightService.getAll().subscribe({
      next: (flights: any[]) => {
        this.allFlights = flights;
        this.results = flights.map((flight: any) => ({
          flightNumber: flight.flightNumber,
          origin: flight.origin,
          destination: flight.destination,
          departTime: this.formatDateTime(flight.departureTime),
          arriveTime: this.formatDateTime(flight.arrivalTime),
          status: flight.status,
          aircraftType: flight.aircraftType,
          availableSeats: flight.availableSeats,
          price: flight.price
        }));
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load flights.';
        this.loading = false;
      }
    });
  }

  onMonthChange(event: any): void {
    const selectedMonth = Number(event.target.value);
    if (selectedMonth === 0) {
      this.results = this.allFlights.map((flight: any) => ({
        flightNumber: flight.flightNumber,
        origin: flight.origin,
        destination: flight.destination,
        departTime: this.formatDateTime(flight.departureTime),
        arriveTime: this.formatDateTime(flight.arrivalTime),
        status: flight.status,
        aircraftType: flight.aircraftType,
        availableSeats: flight.availableSeats,
        price: flight.price
      }));
      return;
    }

    this.results = this.allFlights
      .filter((flight: any) => {
        const date = new Date(flight.departureTime);
        return date.getMonth() + 1 === selectedMonth;
      })
      .map((flight: any) => ({
        flightNumber: flight.flightNumber,
        origin: flight.origin,
        destination: flight.destination,
        departTime: this.formatDateTime(flight.departureTime),
        arriveTime: this.formatDateTime(flight.arrivalTime),
        status: flight.status,
        aircraftType: flight.aircraftType,
        availableSeats: flight.availableSeats,
        price: flight.price
      }));
  }


}
