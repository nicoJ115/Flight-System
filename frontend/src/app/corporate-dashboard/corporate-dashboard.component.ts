import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

interface CompanyBooking {
  bookingId: string;
  employeeName: string;
  department: string;
  destination: string;
  travelDate: string;
  returnDate: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  policyStatus: 'Within Policy' | 'Needs Review' | 'Out of Policy';
  totalCost: number;
}

@Component({
  selector: 'app-corporate-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './corporate-dashboard.component.html',
  styleUrl: './corporate-dashboard.component.css'
})
export class CorporateDashboardComponent implements OnInit {
  currentUser: any = null;

  constructor(private router: Router) { }

  ngOnInit() {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
  }
  bookings: CompanyBooking[] = [
    {
      bookingId: 'CB-1001',
      employeeName: 'Alice Johnson',
      department: 'Finance',
      destination: 'Dallas',
      travelDate: '2026-04-10',
      returnDate: '2026-04-13',
      status: 'Confirmed',
      policyStatus: 'Within Policy',
      totalCost: 420
    },
    {
      bookingId: 'CB-1002',
      employeeName: 'Brian Lee',
      department: 'Operations',
      destination: 'Phoenix',
      travelDate: '2026-04-14',
      returnDate: '2026-04-16',
      status: 'Pending',
      policyStatus: 'Needs Review',
      totalCost: 610
    },
    {
      bookingId: 'CB-1003',
      employeeName: 'Sofia Martinez',
      department: 'HR',
      destination: 'Chicago',
      travelDate: '2026-04-18',
      returnDate: '2026-04-21',
      status: 'Confirmed',
      policyStatus: 'Out of Policy',
      totalCost: 980
    },
    {
      bookingId: 'CB-1004',
      employeeName: 'Daniel Kim',
      department: 'Engineering',
      destination: 'Denver',
      travelDate: '2026-04-22',
      returnDate: '2026-04-24',
      status: 'Pending',
      policyStatus: 'Within Policy',
      totalCost: 355
    }
  ];

  filteredBookings: CompanyBooking[] = [...this.bookings];

  employeeSearch = '';
  selectedDepartment = '';
  selectedStatus = '';
  selectedPolicyStatus = '';

  get totalBookings(): number {
    return this.bookings.length;
  }

  get pendingBookings(): number {
    return this.bookings.filter(b => b.status === 'Pending').length;
  }

  get confirmedBookings(): number {
    return this.bookings.filter(b => b.status === 'Confirmed').length;
  }

  get policyAlerts(): number {
    return this.bookings.filter(
      b => b.policyStatus === 'Needs Review' || b.policyStatus === 'Out of Policy'
    ).length;
  }

  applyFilters(): void {
    this.filteredBookings = this.bookings.filter((booking) => {
      const matchesEmployee =
        !this.employeeSearch ||
        booking.employeeName.toLowerCase().includes(this.employeeSearch.toLowerCase());

      const matchesDepartment =
        !this.selectedDepartment || booking.department === this.selectedDepartment;

      const matchesStatus =
        !this.selectedStatus || booking.status === this.selectedStatus;

      const matchesPolicy =
        !this.selectedPolicyStatus || booking.policyStatus === this.selectedPolicyStatus;

      return matchesEmployee && matchesDepartment && matchesStatus && matchesPolicy;
    });
  }

  clearFilters(): void {
    this.employeeSearch = '';
    this.selectedDepartment = '';
    this.selectedStatus = '';
    this.selectedPolicyStatus = '';
    this.filteredBookings = [...this.bookings];
  }

  approveBooking(booking: CompanyBooking): void {
    booking.status = 'Confirmed';
    if (booking.policyStatus === 'Needs Review') {
      booking.policyStatus = 'Within Policy';
    }
    this.applyFilters();
  }

  cancelBooking(booking: CompanyBooking): void {
    booking.status = 'Cancelled';
    this.applyFilters();
  }

  flagBooking(booking: CompanyBooking): void {
    booking.policyStatus = 'Needs Review';
    this.applyFilters();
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
}
