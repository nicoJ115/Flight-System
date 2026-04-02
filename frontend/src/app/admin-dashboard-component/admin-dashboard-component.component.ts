import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { BookingService } from '../services/booking.service';
import { OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StaffService } from '../services/staff.service';
import { UserService } from '../services/user.service';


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
  viewMode: 'monthly' | 'yearly' = 'monthly';
  monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
  ];
  yAxisTicks: number[] = [];
  Math=Math; 
  displayMaxRevenue: number = 0;
  timeOffRequests: any[] = [];
  selectedRequest: any = null;
  selectedStaff: any = null;
  filterStatus: 'all' | 'pending' | 'approved' | 'denied' = 'all';
  filteredRequests: any[] = [];
  userMap: { [id: string]: any } = {};
  isMobileMenuOpen: boolean = false;

  constructor(private router: Router, private bookingService: BookingService, private staffService: StaffService, private userService: UserService ) {}

  ngOnInit(): void {
    this.loadBookings();
    this.loadTimeOffRequests();
    this.calculateRevenue();
  }

  loadTimeOffRequests() {
    this.staffService.getTimeOff().subscribe(async requests => {
      console.log("TIME OFF REQUESTS:", requests);
      this.timeOffRequests = requests;
      
      requests.forEach(req => {
        if (!this.userMap[req.staffId]) {
          this.userService.getById(req.staffId).then(user => {
            this.userMap[req.staffId] = user;
          });
        }
        if(req.createdAt) {
          const convertedStartDate = this.toJsDate(req.startDate);
          const convertedEndDate = this.toJsDate(req.endDate);
          if (convertedStartDate) {
            req.startDate = convertedStartDate;
          }
          if (convertedEndDate) {
            req.endDate = convertedEndDate;
          }
        }
      });

      this.applyRequestFilter();
      console.log("USER MAP:", this.userMap);
    });
  }
  
  loadBookings() {
      this.bookingService.getAll().subscribe(data => {
        this.bookings = data;
        this.calculateRevenue();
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

    const rawMax = Math.max(...Object.values(revenueByFlight).map(v => Number(v) || 0),1);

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


  async viewRequestDetails(request: any) {
    this.selectedRequest = request;
    this.selectedStaff = await this.userService.getById(request.staffId);
  }
  
  applyRequestFilter() {
    if (this.filterStatus === 'all') {
      this.filteredRequests = this.timeOffRequests;
    } else {
      this.filteredRequests = this.timeOffRequests.filter(
        r => r.status === this.filterStatus
      );
    }
  }

  setFilter(status: 'all' | 'pending' | 'approved' | 'denied') {
    this.filterStatus = status;
    this.applyRequestFilter();
  }

  async approveRequest() {
    if (!this.selectedRequest) return;

    await this.staffService.reviewTimeOff(
      this.selectedRequest.id,
      'approved',
      'admin'
    );

    this.loadTimeOffRequests(); // refresh
    this.selectedRequest = null;
  }

  async rejectRequest() {
    if (!this.selectedRequest) return;

    await this.staffService.reviewTimeOff(
      this.selectedRequest.id,
      'denied',
      'admin'
    );

    this.loadTimeOffRequests(); // refresh
    this.selectedRequest = null;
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

}
