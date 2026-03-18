import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';


@Component({
  selector: 'app-admin-dashboard-component',
  imports: [CommonModule],
  templateUrl: './admin-dashboard-component.component.html',
  styleUrl: './admin-dashboard-component.component.css'
})
export class AdminDashboardComponentComponent {
  constructor(private router: Router) {}

  logout(): void {
    this.router.navigate(['/']);
  }

  goToManageFlights(): void {
    this.router.navigate(['/admin/manage-flights']);
  }

  goToManageUsers(): void {
    this.router.navigate(['/admin/manage-users']);
  }

}
