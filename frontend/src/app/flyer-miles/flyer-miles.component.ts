import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { firstValueFrom } from 'rxjs';
import { UserService } from '../services/user.service';
import { User } from '../models';

@Component({
  selector: 'app-flyer-miles',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './flyer-miles.component.html',
  styleUrl: './flyer-miles.component.css'
})
export class FlyerMilesComponent implements OnInit {
  private auth = inject(Auth);

  currentUser: User | null = null;
  loading = true;
  error: string | null = null;
  currentTier = 'Member';

  tierDescriptions = [
    {
      name: 'Member',
      minMiles: 0,
      maxMiles: 9999,
      perks: [
        'Earn base miles on all eligible bookings',
        'Access to member-only promotions'
      ]
    },
    {
      name: 'Silver',
      minMiles: 10000,
      maxMiles: 24999,
      perks: [
        'Priority check-in',
        '1 free checked bag',
        '10% bonus miles on eligible flights'
      ]
    },
    {
      name: 'Gold',
      minMiles: 25000,
      maxMiles: 49999,
      perks: [
        'All Silver perks',
        'Priority boarding',
        'Complimentary seat selection',
        '25% bonus miles on eligible flights'
      ]
    },
    {
      name: 'Platinum',
      minMiles: 50000,
      maxMiles: null, 
      perks: [
        'All Gold perks',
        'Lounge access',
        'Complimentary upgrades when available',
        '50% bonus miles on eligible flights',
        'Dedicated customer support'
      ]
    }
  ];

  constructor(
    private router: Router,
    private userService: UserService
  ) {}

  async ngOnInit(): Promise<void> {
    try {
      const authUser = await firstValueFrom(user(this.auth));

      if (!authUser?.email) {
        this.error = 'No authenticated user.';
        this.loading = false;
        return;
      }

      const dbUser = await this.userService.getUserByEmail(authUser.email);

      if (!dbUser) {
        this.error = 'User not found.';
        this.loading = false;
        return;
      }

      this.currentUser = dbUser;
      this.currentTier = this.getTierFromMiles(dbUser.milePoints || 0);
      this.loading = false;

    } catch (err) {
      console.error('Failed to load flyer miles data:', err);
      this.error = 'Failed to load data.';
      this.loading = false;
    }
  }

  getTierFromMiles(miles: number): string {
    if (miles >= 50000) return 'Platinum';
    if (miles >= 25000) return 'Gold';
    if (miles >= 10000) return 'Silver';
    return 'Member';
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