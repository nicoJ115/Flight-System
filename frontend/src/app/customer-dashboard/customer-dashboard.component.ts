import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlightService } from '../services/flight.service';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule
} from '@angular/forms';
import { Router } from '@angular/router';

type TripType = 'oneway' | 'roundtrip' | 'multicity';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './customer-dashboard.component.html',
  styleUrls: ['./customer-dashboard.component.css']
})
export class CustomerDashboardComponent implements OnInit {
  tripType: TripType = 'oneway';
  loading = false;
  error: string | null = null;
  results: any[] = [];

  form!: FormGroup;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private flightService: FlightService
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      passengers: [1, [Validators.required, Validators.min(1), Validators.max(9)]],
      cabin: ['economy', Validators.required],

      origin: [''],
      destination: [''],
      departDate: [''],
      returnDate: [''],

      legs: this.fb.array([]),
    });

    this.setTripType('oneway');
    this.loadAllFlights();
  }

  logout(): void {
    this.router.navigate(['/']);
  }

  get legs(): FormArray {
    return this.form.get('legs') as FormArray;
  }

  get legGroups(): FormGroup[] {
    return this.legs.controls as FormGroup[];
  }

  setTripType(type: TripType): void {
    this.tripType = type;
    this.error = null;
    // this.results = [];

    this.form.patchValue({
      passengers: 1,
      cabin: 'economy',
      origin: '',
      destination: '',
      departDate: '',
      returnDate: '',
    });

    while (this.legs.length) {
      this.legs.removeAt(0);
    }

    const origin = this.form.get('origin');
    const destination = this.form.get('destination');
    const departDate = this.form.get('departDate');
    const returnDate = this.form.get('returnDate');

    origin?.clearValidators();
    destination?.clearValidators();
    departDate?.clearValidators();
    returnDate?.clearValidators();

    if (type === 'multicity') {
      this.addLeg();
      this.addLeg();
    }

    origin?.updateValueAndValidity();
    destination?.updateValueAndValidity();
    departDate?.updateValueAndValidity();
    returnDate?.updateValueAndValidity();
  }

  private createLeg(): FormGroup {
    return this.fb.group({
      origin: ['', Validators.required],
      destination: ['', Validators.required],
      departDate: ['', Validators.required],
    });
  }

  addLeg(): void {
    if (this.legs.length >= 6) return;
    this.legs.push(this.createLeg());
  }

  removeLeg(index: number): void {
    if (this.legs.length <= 2) return;
    this.legs.removeAt(index);
  }

  loadAllFlights(): void {
    this.loading = true;
    this.error = null;
  
    this.flightService.getAll().subscribe({
      next: (flights: any[]) => {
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

  searchFlights(): void {
    this.error = null;
    this.results = [];
    this.loading = true; 
  
    if (this.tripType === 'multicity' && this.legs.invalid) {
      this.legs.markAllAsTouched();
      this.loading = false; 
      return;
    }
  
    const origin = this.form.value.origin?.trim().toLowerCase() || '';
    const destination = this.form.value.destination?.trim().toLowerCase() || '';
    const departDate = this.form.value.departDate || '';
    const passengers = this.form.value.passengers || 1;
  
    this.flightService.getAll().subscribe({
      next: (flights: any[]) => {
        this.results = flights
          .filter((flight: any) => {
            const flightOrigin = flight.origin?.trim().toLowerCase() || '';
            const flightDestination = flight.destination?.trim().toLowerCase() || '';
            const flightDate = this.formatFlightDate(flight.departureTime);
  
            const matchesOrigin = !origin || flightOrigin.includes(origin);
            const matchesDestination = !destination || flightDestination.includes(destination);
            const matchesDate = !departDate || flightDate === departDate;
            const matchesPassengers = flight.availableSeats >= passengers;
            
            return (
              matchesOrigin &&
              matchesDestination &&
              matchesDate &&
              matchesPassengers
            );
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
  
        this.loading = false;
  
        if (!this.results.length) {
          this.error = 'No matching flights found.';
        }
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load flights.';
        this.loading = false;
      }
    });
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
}