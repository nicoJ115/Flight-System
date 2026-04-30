import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FlightService } from '../services/flight.service';
import { BookingService } from '../services/booking.service';
import { UserService } from '../services/user.service';
import { VoucherService } from '../services/voucher.service';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,

} from '@angular/forms';
import { Booking, Flight,User } from '../models';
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
  currentPage = 1;
  pageSize = 10;
  seatOptions: string[] = [];
  selectedFlight: any | null = null;
  bookingForm!: FormGroup;
  bookingLoading = false;
  bookingError = '';
  showSeatMap = false;

  form!: FormGroup;
  currentUser: any;
  hasSearched = false;
  cheapestFlights: any[] = [];
  allSearchableFlights: any[] = [];

  availableVouchers: any[] = [];
  selectedVoucher: any | null = null;

  months = [
    { value: 1, label: '01' },
    { value: 2, label: '02' },
    { value: 3, label: '03' },
    { value: 4, label: '04' },
    { value: 5, label: '05' },
    { value: 6, label: '06' },
    { value: 7, label: '07' },
    { value: 8, label: '08' },
    { value: 9, label: '09' },
    { value: 10, label: '10' },
    { value: 11, label: '11' },
    { value: 12, label: '12' },
  ];
  
  years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() + i);

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private flightService: FlightService,
    private bookingService: BookingService,   // <-- add this
    private userService: UserService,          // <-- add this
    private voucherService: VoucherService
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

    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.loadVouchers();
    this.loadCheapestFlights();
  }

  loadCheapestFlights(): void {
    this.flightService.getByStatus('scheduled').subscribe({
      next: (flights: any[]) => {
        const now = new Date();
  
        this.allSearchableFlights = flights
          .map((flight: any) => {
            const departureTime = this.toDate(flight.departureTime);
            const arrivalTime = this.toDate(flight.arrivalTime);
  
            return {
              ...flight,
              departureTime,
              arrivalTime,
              departTime: this.formatDateTime(departureTime),
              arriveTime: this.formatDateTime(arrivalTime),
            };
          })
          .filter((flight: any) => {
            return (
              flight.id &&
              flight.flightNumber &&
              flight.origin?.trim() &&
              flight.destination?.trim() &&
              flight.departureTime instanceof Date &&
              flight.arrivalTime instanceof Date &&
              !isNaN(flight.departureTime.getTime()) &&
              !isNaN(flight.arrivalTime.getTime()) &&
              flight.departureTime > now &&
              flight.availableSeats > 0 &&
              flight.price !== null &&
              flight.price !== undefined
            );
          });
  
        this.cheapestFlights = [...this.allSearchableFlights]
          .sort((a, b) => a.price - b.price)
          .slice(0, 3);
      },
      error: (err) => console.error('Failed to load cheapest flights', err),
    });
  }

  toDate(value: any): Date {
    if (value?.toDate) return value.toDate();
    if (value?.seconds) return new Date(value.seconds * 1000);
    return new Date(value);
  }

  logout(): void {
    this.router.navigate(['/']);
  }

  dashboard(): void {
    this.router.navigate(['/customer']);
  }

  corporateDashboard(): void {
    this.router.navigate(['/customer/corporate-dashboard']);
  }

  booking():void{
    this.router.navigate(['/customer/bookings']);
  }

  flyerMiles(): void {
    this.router.navigate(['/customer/flyer-miles']);
  }

  vouchers(): void {
    this.router.navigate(['/customer/vouchers']);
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
    this.hasSearched = false;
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

    if (type === 'multicity') {
      this.addLeg();
      this.addLeg();
    }

    origin?.updateValueAndValidity();
    destination?.updateValueAndValidity();
    departDate?.updateValueAndValidity();
    returnDate?.updateValueAndValidity();
  }

  createLeg(): FormGroup {
    return this.fb.group({
      origin: [''],
      destination: [''],
      departDate: ['']   // ← this makes it empty by default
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
          id: flight.id,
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
    this.hasSearched = true;
    this.error = null;
    this.results = [];
    this.loading = true;
  
    if (this.tripType === 'multicity' && this.legs.invalid) {
      this.legs.markAllAsTouched();
      this.loading = false;
      this.error = 'Please fill out all multi-city legs.';
      return;
    }
  
    const passengers = this.form.value.passengers || 1;
    const flights = this.allSearchableFlights.filter(
      (flight: any) => flight.availableSeats >= passengers
    );
  
    if (this.tripType === 'multicity') {
      this.results = this.legs.value.flatMap((leg: any, index: number) => {
        const origin = leg.origin?.trim().toLowerCase() || '';
        const destination = leg.destination?.trim().toLowerCase() || '';
        const departDate = leg.departDate || '';
  
        return flights
          .filter((flight: any) => {
            const flightOrigin = flight.origin?.trim().toLowerCase() || '';
            const flightDestination = flight.destination?.trim().toLowerCase() || '';
            const flightDate = this.formatFlightDate(flight.departureTime);
  
            return (
              (!origin || flightOrigin.includes(origin)) &&
              (!destination || flightDestination.includes(destination)) &&
              (!departDate || flightDate === departDate)
            );
          })
          .map((flight: any) => ({
            ...flight,
            legNumber: index + 1,
          }));
      });
    } else {
      const origin = this.form.value.origin?.trim().toLowerCase() || '';
      const destination = this.form.value.destination?.trim().toLowerCase() || '';
      const departDate = this.form.value.departDate || '';
  
      this.results = flights.filter((flight: any) => {
        const flightOrigin = flight.origin?.trim().toLowerCase() || '';
        const flightDestination = flight.destination?.trim().toLowerCase() || '';
        const flightDate = this.formatFlightDate(flight.departureTime);
  
        return (
          (!origin || flightOrigin.includes(origin)) &&
          (!destination || flightDestination.includes(destination)) &&
          (!departDate || flightDate === departDate)
        );
      });
    }
  
    this.currentPage = 1;
    this.loading = false;
  
    if (!this.results.length) {
      this.error = 'No matching flights found.';
    }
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

  get baggageFees(): number {
    return (this.bookingForm.get('baggageInfo.checkedBags')?.value ?? 0) * 35;
  }

  get milesDiscount(): number {
    return Math.floor((this.bookingForm.get('milesApplied')?.value ?? 0) / 100);
  }

  get bookingTotal(): number {
    return Math.max(0, this.selectedFlight!.price + this.baggageFees - this.milesDiscount - this.voucherDiscount);
  }

  get specialServiceControls() {
    return (this.bookingForm.get('specialServices') as FormArray).controls;
  }

  selectFlight(flight: Flight): void {
    this.selectedFlight = flight;
    const seatCount = Number(flight.availableSeats) || 0;
    this.seatOptions = this.generateSeatOptions(seatCount);
    this.buildBookingForm();
    this.bookingError = '';
    
    setTimeout(() => {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }


  private buildBookingForm(): void {
    this.bookingForm = this.fb.group({
      seatNumber: ['', Validators.required],
      milesApplied: [0],
      voucherId: [''],
  
      paymentInfo: this.fb.group({
        cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
        cardName: ['', Validators.required],
        expMonth: ['', Validators.required],
        expYear: ['', Validators.required],
        cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
      }, { validators: this.expirationValidator }),
  
      baggageInfo: this.fb.group({
        checkedBags: [0],
        specialItems: [''],
      }),
      specialServices: this.fb.array([]),
    });
  
    this.bookingForm.get('voucherId')?.valueChanges.subscribe((voucherId) => {
      this.selectedVoucher =
        this.availableVouchers.find(v => v.id === voucherId) || null;
    });
  }

  expirationValidator(group: any) {
    const month = Number(group.get('expMonth')?.value);
    const year = Number(group.get('expYear')?.value);
  
    if (!month || !year) return null;
  
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
  
    if (year < currentYear) return { expired: true };
    if (year === currentYear && month < currentMonth) return { expired: true };
  
    return null;
  }

  cancelBooking(): void {
    this.selectedFlight = null;
    this.selectedVoucher = null;
    this.bookingError = '';
  }

  addSpecialService(): void {
    const arr = this.bookingForm.get('specialServices') as FormArray;
    arr.push(this.fb.group({ type: ['wheelchair'], details: [''] }));
  }

  removeSpecialService(i: number): void {
    (this.bookingForm.get('specialServices') as FormArray).removeAt(i);
  }

  selectSeat(seat: string): void {
    this.bookingForm.patchValue({
      seatNumber: seat
    });
  
    this.bookingForm.get('seatNumber')?.markAsTouched();
  }

  openSeatMap(): void {
    this.showSeatMap = true;
  }
  
  closeSeatMap(): void {
    this.showSeatMap = false;
  }

  async submitBooking(): Promise<void> {
    console.log('selectedFlight:', this.selectedFlight);  
    if (!this.selectedFlight) return;
    this.bookingLoading = true;
    this.bookingError = '';

    const raw = this.bookingForm.value;

    const user: User = JSON.parse(localStorage.getItem('currentUser') || '{}');
    console.log("user info: ",user);
    this.currentUser = user
    console.log(this.currentUser);
    var milesEarned = this.selectedFlight.price * .7;

    const payload: Omit<Booking, 'id'> = {
      flightId:     this.selectedFlight.id,
      customerId:   this.currentUser.id,
      seatNumber:   raw.seatNumber,
      milesApplied: raw.milesApplied ?? 0,
      milesEarned:  milesEarned,
      totalPrice:   this.bookingTotal,
      status:       'confirmed',

      voucherId: this.selectedVoucher?.id ?? null,
      voucherCode: this.selectedVoucher?.code ?? null,
      voucherAmountApplied: this.voucherDiscount,    
      
      baggageInfo: {
        checkedBags:  raw.baggageInfo.checkedBags,
        fees:         this.baggageFees,
        specialItems: raw.baggageInfo.specialItems
          ? raw.baggageInfo.specialItems.split(',').map((s: string) => s.trim()).filter(Boolean)
          : [],
      },
      specialServices: raw.specialServices,
      createdAt: new Date(),
    }as any;
    console.log(payload)

    try {
      const bookingId = await this.bookingService.create(payload);

      const currentMiles = Number(this.currentUser.milePoints) || 0;
      const updatedMiles = currentMiles + milesEarned;

      await this.userService.update(this.currentUser.id, {
        milePoints: updatedMiles,
      });

      this.currentUser.milePoints = updatedMiles;
      localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
    
      if (this.selectedVoucher?.id) {
        await this.voucherService.redeemVoucher(
          this.selectedVoucher.id,
          bookingId
        );
      }
    
      await this.flightService.update(this.selectedFlight.id, {
        availableSeats: this.selectedFlight.availableSeats - 1,
      });
    
      this.selectedFlight = null;
      this.selectedVoucher = null;
      this.bookingLoading = false;
    
      this.loadVouchers(); // refresh list
    } catch (err: any) {
      this.bookingError = err.message ?? 'Booking failed. Please try again.';
      this.bookingLoading = false;
    }
  }

  generateSeatOptions(seatCount: number): string[] {
    const letters = ['A', 'B', 'C', 'D'];
    const seats: string[] = [];
  
    for (let i = 0; i < seatCount; i++) {
      const row = Math.floor(i / 4) + 1;
      const letter = letters[i % 4];
      seats.push(`${row}${letter}`);
    }
  
    return seats;
  }

  loadVouchers(): void {
    if (!this.currentUser?.id) return;
  
    this.voucherService.getActiveByCustomer(this.currentUser.id).subscribe({
      next: (vouchers: any[]) => {
        const now = new Date();
  
        this.availableVouchers = vouchers.filter(v => {
          if (v.status !== 'active') return false;
          if (v.redeemedAt) return false;
          if (!v.expiresAt) return true;
  
          const expiry = new Date(v.expiresAt);
          return isNaN(expiry.getTime()) || expiry > now;
        });
      },
      error: (err) => {
        console.error('Failed to load vouchers', err);
      }
    });
  }

  get voucherDiscount(): number {
    if (!this.selectedVoucher) return 0;
  
    const subtotal =
      this.selectedFlight!.price + this.baggageFees - this.milesDiscount;
  
    return Math.min(
      this.selectedVoucher.amount || 0,
      Math.max(0, subtotal)
    );
  }

  get paginatedResults(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.results.slice(start, start + this.pageSize);
  }
  
  get totalPages(): number {
    return Math.ceil(this.results.length / this.pageSize);
  }
  
  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
  }
  
  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }
  
  previousPage(): void {
    this.goToPage(this.currentPage - 1);
  }

}