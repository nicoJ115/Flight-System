import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookingService } from '../services/booking.service';
import { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../services/staff.service';
import { UserService } from '../services/user.service';
import { FlightService } from '../services/flight.service';
import { Flight, User } from '../models';
import { AdminNavbarComponent } from '../admin-navbar/admin-navbar.component';

@Component({
  selector: 'app-admin-dashboard-component',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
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
  revenueMode: 'total' | 'month' | 'lastMonth' = 'total';
  seatMode: 'sold' | 'occupancy' | 'available' = 'sold';
  flightMode: 'count' | 'today' | 'routes' = 'count';

  yAxisTicks: number[] = [];
  Math = Math;
  displayMaxRevenue: number = 0;
  userMap: { [id: string]: any } = {};
  isMobileMenuOpen: boolean = false;

  revenueThisMonth: number = 0;
  revenueLastMonth: number = 0;
  revenueChange: number = 0;
  revenueTotal: number = 0;
  totalSeats: number = 0;
  totalSold: number = 0;
  totalAvailable: number = 0;
  occupancyRate: number = 0;
  totalFlightsBooked: number = 0;
  flightsToday: number = 0;
  uniqueRoutes: number = 0;
  flights: Flight[] = [];
  currentUser: User | null = null;
  topLimit: number = 10;
  topLimitOptions: number[] = [10, 25, 50, 0]; // 0 = All
  displayedRevenueKeys: string[] = [];


  constructor(private router: Router, private bookingService: BookingService, private staffService: StaffService, private userService: UserService, private flightService: FlightService) { }

  ngOnInit(): void {
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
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
      this.calculateMonthlyRevenueKPIs();
      this.calculateTotalRevenue();
      this.calculateFlightKPIs();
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

    this.updateDisplayedRevenueKeys();

  }

  updateDisplayedRevenueKeys() {
    if (this.topLimit === 0) {
      this.displayedRevenueKeys = this.revenueKeys;
    } else {
      this.displayedRevenueKeys = this.revenueKeys.slice(0, this.topLimit);
    }
  }


  setView(mode: 'monthly' | 'yearly') {
    this.viewMode = mode;
    this.calculateRevenue();
  }

  goToManageUsers(): void {
    this.router.navigate(['/admin/manage-users']);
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

  toggleRevenueMode() {
    const modes = ['total', 'month', 'lastMonth'] as const;
    const index = modes.indexOf(this.revenueMode);
    this.revenueMode = modes[(index + 1) % modes.length];
  }

  toggleSeatMode() {
    const modes = ['sold', 'occupancy', 'available'] as const;
    const index = modes.indexOf(this.seatMode);
    this.seatMode = modes[(index + 1) % modes.length];
  }

  toggleFlightMode() {
    const modes = ['count', 'today', 'routes'] as const;
    const index = modes.indexOf(this.flightMode);
    this.flightMode = modes[(index + 1) % modes.length];
  }



  calculateTotalRevenue() {
    let total = 0;

    this.bookings.forEach(b => {
      const price = Number(b.totalPrice) || 0;
      total += price;
    });

    this.revenueTotal = total;
  }

  calculateMonthlyRevenueKPIs() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    let revenueThisMonth = 0;
    let revenueLastMonth = 0;

    this.bookings.forEach(b => {
      const date = this.toJsDate(b.createdAt);
      if (!date) return;
      const month = date.getMonth();
      const year = date.getFullYear();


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

    this.totalSeats = totalSeats;
    this.totalAvailable = totalAvailable;
    this.totalSold = totalSeats - totalAvailable;

    this.occupancyRate = totalSeats > 0 ? Math.round((this.totalSold / totalSeats) * 100) : 0;
  }

  calculateFlightKPIs() {
    this.totalFlightsBooked = this.bookings.length;

    const today = new Date().toDateString();
    this.flightsToday = this.bookings.filter(b =>
      this.toJsDate(b.createdAt)?.toDateString() === today
    ).length;

    const routeSet = new Set(
      this.bookings.map(b => `${b.origin}-${b.destination}`)
    );
    this.uniqueRoutes = routeSet.size;
  }

  formatCurrency(value: number): string {
    if (!value) return '$0';

    if (value >= 1_000_000) {
      return '$' + (value / 1_000_000).toFixed(1) + 'M';
    }

    if (value >= 1_000) {
      return '$' + (value / 1_000).toFixed(1) + 'k';
    }

    return '$' + value.toFixed(0);
  }

}
