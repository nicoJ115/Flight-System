import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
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

  constructor(private router: Router, private fb: FormBuilder) {}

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
  }

  logout(): void {
    this.router.navigate(['/role-selection']);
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
    this.results = [];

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

    if (type === 'oneway') {
      origin?.setValidators([Validators.required]);
      destination?.setValidators([Validators.required]);
      departDate?.setValidators([Validators.required]);
    }

    if (type === 'roundtrip') {
      origin?.setValidators([Validators.required]);
      destination?.setValidators([Validators.required]);
      departDate?.setValidators([Validators.required]);
      returnDate?.setValidators([Validators.required]);
    }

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

  searchFlights(): void {
    this.error = null;
    this.results = [];

    if (this.tripType !== 'multicity' && this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (this.tripType === 'multicity' && this.legs.invalid) {
      this.legs.markAllAsTouched();
      return;
    }

    const legs =
      this.tripType === 'multicity'
        ? this.form.value.legs
        : [
            {
              origin: this.form.value.origin,
              destination: this.form.value.destination,
              departDate: this.form.value.departDate,
            },
          ];

    this.results = legs.map((leg: any, index: number) => ({
      airline: 'Miner Air',
      flightNumber: `MA-${100 + index}`,
      origin: leg.origin,
      destination: leg.destination,
      departTime: `${leg.departDate} 08:00`,
      arriveTime: `${leg.departDate} 10:30`,
      price: 199 + index * 55,
    }));
  }
}