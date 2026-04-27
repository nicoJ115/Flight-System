import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Voucher } from '../models';
import { VoucherService } from '../services/voucher.service';
import { Auth } from '@angular/fire/auth';
import { User } from '../models';

@Component({
  selector: 'app-vouchers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './vouchers.component.html',
  styleUrl: './vouchers.component.css'
})
export class VouchersComponent implements OnInit {
  currentUser: User | null = null;
  private voucherService = inject(VoucherService);
  private auth = inject(Auth);

  vouchersList: Voucher[] = [];
  loading = true;
  error = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
    const user = this.auth.currentUser;

    if (!user) {
      this.error = 'You must be logged in';
      this.loading = false;
      return;
    }

    this.voucherService.getByCustomer(user.uid).subscribe({
      next: (data) => {
        this.vouchersList = data;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load';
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

  formatDate(value: any): string {
    if (!value) return 'No expiration date';

    let d: Date;

    if (typeof value.toDate === 'function') {
      d = value.toDate();
    } else if (value instanceof Date) {
      d = value;
    } else {
      d = new Date(value);
    }

    if (isNaN(d.getTime())) return 'No expiration';

    return d.toLocaleDateString();
  }
}
