import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-vouchers',
  imports: [CommonModule, FormsModule],
  templateUrl: './vouchers.component.html',
  styleUrl: './vouchers.component.css'
})
export class VouchersComponent {
  constructor(private router: Router) {}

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
