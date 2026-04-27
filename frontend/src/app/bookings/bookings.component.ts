import { Component, OnInit  } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { BookingService } from '../services/booking.service';
import { FlightService } from '../services/flight.service';
import { User, Booking, Flight } from '../models';

@Component({
  selector: 'app-bookings',
  standalone: true,          // <-- add this if it's missing
  imports: [CommonModule], 
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css'
})
export class BookingsComponent implements OnInit {
  currentUser: User | null = null;
  bookings: Booking[] = [];
  loading = false;
  error: string | null = null;

  //This was added for the reschduling 
  selectedBooking: Booking | null = null;
  availableFlights: Flight[] = [];
  loadingFlights = false;
  flightError: string | null = null;

  constructor(
    private router: Router,
    private bookingService: BookingService,
    private flightService: FlightService
  ){}

  ngOnInit(): void {
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.loadBookings();
  }


  loadBookings(): void {
    if (!this.currentUser?.id) return;
    this.loading = true;
    const user: User = JSON.parse(localStorage.getItem('currentUser') || '{}');

    this.bookingService.getByCustomer(this.currentUser.id).subscribe({
      next: (bookings) => {
        this.bookings = bookings;
        console.log(this.bookings)
        this.loading = false;
        
      },
      error: (err) => {
        console.error(err);
        this.error = 'Failed to load bookings.';
        this.loading = false;
      }
    });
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

  async deleteBooking(booking: Booking): Promise<void> {
    const confirmed = confirm(`Are you sure you want to refund booking for flight ${booking.flightId}?`);
    if (!confirmed) return;

    try {
      const flight = await this.flightService.getById(booking.flightId);
      if (flight) {
        await this.flightService.update(flight.flightNumber, { availableSeats: flight['availableSeats'] + 1 });
      }
      await this.bookingService.delete(booking.id);
      this.bookings = this.bookings.filter(b => b.id !== booking.id);
    } catch (err: any) {
      this.error = err.message ?? 'Failed to delete booking.';
    }
  }

  closeReschedule(): void {
    this.selectedBooking = null;
    this.availableFlights = [];
    this.flightError = null;
  }

  async confirmReschedule(newFlight: Flight): Promise<void> {
    if (!this.selectedBooking) return;

    try {
      await this.bookingService.reschedule(this.selectedBooking.id, newFlight.id);

      // Manually update the flightId on the local booking instead of expecting a return value
      this.bookings = this.bookings.map(b =>
        b.id === this.selectedBooking!.id
          ? { ...b, flightId: newFlight.id }
          : b
      );

      this.closeReschedule();
    } catch (err: any) {
      this.flightError = err.message ?? 'Failed to reschedule booking.';
    }
  }
    openReschedule(booking: Booking): void {
    this.selectedBooking = booking;
    this.availableFlights = [];
    this.flightError = null;
    this.loadingFlights = true;

    this.flightService.getLaterFlights(booking.flightId).subscribe({
      next: (flights) => {
        this.availableFlights = flights;
        this.loadingFlights = false;
      },
      error: (err) => {
        console.error(err);
        this.flightError = 'Could not load available flights.';
        this.loadingFlights = false;
      }
    });
  }

}
