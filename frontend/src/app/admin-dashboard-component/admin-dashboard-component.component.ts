import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookingService } from '../services/booking.service';
import { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../services/staff.service';
import { UserService } from '../services/user.service';
import { FlightService } from '../services/flight.service';
import { Flight } from '../models';

@Component({
  selector: 'app-admin-dashboard-component',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-dashboard-component.component.html',
  styleUrl: './admin-dashboard-component.component.css'
})
export class AdminDashboardComponentComponent implements OnInit {
  bookings: any[] = [];
  revenueData: { [key: string]: number } = {};
  revenueKeys: string[] = [];
  maxRevenue: number = 0;
  selectedMonth: number = new Date().getMonth() + 1;
  selectedYear: number = new Date().getFullYear();
  viewMode: 'yearly' | 'monthly' = 'yearly';
  monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  filterStatus: 'all' | 'pending' | 'approved' | 'denied' = 'all';
  yAxisTicks: number[] = [];
  Math = Math;
  displayMaxRevenue: number = 0;
  userMap: { [id: string]: any } = {};
  isMobileMenuOpen: boolean = false;
  revenueThisMonth: number = 0;
  revenueLastMonth: number = 0;
  revenueChange: number = 0;
  totalSeats: number = 0;
  totalSold: number = 0;
  totalFlightsBooked: number = 0;
  flights: Flight[] = [];

  constructor(private router: Router, private bookingService: BookingService, private staffService: StaffService, private userService: UserService, private flightService: FlightService) { }

  ngOnInit(): void {
    this.loadBookings();
    this.loadFlights();

  }

  loadFlights() {
    this.flightService.getAll().subscribe(data => {
      data.forEach(flight => {
        // If layovers is a string, parse it
        if (typeof flight.layovers === 'string') {
          try {
            flight.layovers = JSON.parse(flight.layovers);
          } catch {
            flight.layovers = [];
          }
        }
      });

      this.flights = data;
      this.calculateSeatKPIs();
      
    });
  }

  loadBookings() {
    this.bookingService.getAll().subscribe(data => {
      this.bookings = data;
      this.calculateRevenue();
      this.calculateRevenueKPIs();
      this.calculateFlightCount();
    });
  }

  calculateRevenue() {
    const revenueByFlight: { [flightId: string]: number } = {};

    this.bookings.forEach(b => {
      // FIX: use createdAt instead of timestamp
      const date = this.toJsDate(b.createdAt);
      const flightId = b.flightId;

      if (!date) return; // skip if date is invalid

      // YEARLY FILTER
      if (this.viewMode === 'yearly') {
        if (date.getFullYear() !== Number(this.selectedYear)) return;
      }

      // MONTHLY FILTER
      if (this.viewMode === 'monthly') {
        if (date.getFullYear() !== Number(this.selectedYear)) return;
        if (date.getMonth() + 1 !== Number(this.selectedMonth)) return;
      }

      if (!revenueByFlight[flightId]) {
        revenueByFlight[flightId] = 0;
      }

      revenueByFlight[flightId] += Number(b.totalPrice);
    });

    this.revenueData = revenueByFlight;
    this.revenueKeys = Object.keys(revenueByFlight);

    const rawMax = Math.max(...Object.values(revenueByFlight).map(v => Number(v) || 0), 1);

    // round up to nice interval
    const steps = 5;
    const interval = Math.ceil(rawMax / steps);

    this.displayMaxRevenue = interval * steps * 1.1;
    this.maxRevenue = rawMax;

    this.generateYAxis();
    this.yAxisTicks = this.yAxisTicks.map(v => Math.round(v));
    this.revenueKeys = Object.keys(this.revenueData).sort((a, b) => this.revenueData[b] - this.revenueData[a]);

  }


  setView(mode: 'monthly' | 'yearly') {
    this.viewMode = mode;
    this.calculateRevenue();
  }

  logout(): void {
    this.router.navigate(['/']);
  }

  goToManageFlights(): void {
    this.router.navigate(['/admin/manage-flights']);
  }

  goToManageUsers(): void {
    this.router.navigate(['/admin/manage-users']);
  }

  nav(page: string) {
    this.router.navigate([`/${page}`]);
  }

  generateYAxis() {
    const steps = 5;
    const interval = this.displayMaxRevenue / steps;

    this.yAxisTicks = [];

    for (let i = 0; i <= steps; i++) {
      this.yAxisTicks.push(i * interval);
    }

    this.yAxisTicks.reverse();
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  setFilter(status: 'all' | 'pending' | 'approved' | 'denied') {
    this.filterStatus = status;
  }

  toJsDate(value: any): Date | null {
    if (!value) return null;

    // Firestore Timestamp
    if (typeof value.toDate === 'function') {
      return value.toDate();
    }

    // Already a JS Date
    if (value instanceof Date) {
      return value;
    }

    // ISO string or number
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  calculateRevenueKPIs() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let revenueThisMonth = 0;
    let revenueLastMonth = 0;

    this.bookings.forEach(b => {
      const date = new Date(b.createdAt);
      const month = date.getMonth();
      const year = date.getFullYear();
      console.log(`Booking ${b.id}: date=${date}, month=${month}, year=${year}, totalPrice=${b.totalPrice}`);
      if (year === currentYear && month === currentMonth) {
        revenueThisMonth += b.totalPrice;
      }

      if (
        (month === currentMonth - 1 && year === currentYear) ||
        (currentMonth === 0 && month === 11 && year === currentYear - 1)
      ) {
        revenueLastMonth += b.totalPrice;
      }
    });

    this.revenueThisMonth = revenueThisMonth;
    this.revenueLastMonth = revenueLastMonth;

    // % change
    if (revenueLastMonth > 0) {
      this.revenueChange = ((revenueThisMonth - revenueLastMonth) / revenueLastMonth) * 100;
    } else {
      this.revenueChange = 0; 
    }
  }

  calculateSeatKPIs() {
    let totalSeats = 0;
    let totalAvailable = 0;



    this.flights.forEach(f => {
      totalSeats += f.totalSeats;
      totalAvailable += f.availableSeats;
    });

    console.log("Flights:", this.flights);
    console.log("Bookings:", this.bookings);
    console.log("Total seats:", totalSeats);
    console.log("Total available:", totalAvailable);
   
    this.totalSeats = totalSeats;
    this.totalSold = totalSeats - totalAvailable;
     console.log("Total sold:", this.totalSold);
  }

  calculateFlightCount() {
    this.totalFlightsBooked = this.bookings.length;
  }

}
