import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface Role {
  id: string;
  title: string;
  icon: string;
  description: string;
  color: string;
}

@Component({
  selector: 'app-role-selection',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './role-selection.component.html',
  styleUrls: ['./role-selection.component.css']
})
export class RoleSelectionComponent {
  selectedRole: string | null = null;

  roles: Role[] = [
    {
      id: 'customer',
      title: 'Customer',
      icon: 'person',
      description: 'Book flights, manage trips, earn rewards',
      color: 'blue'
    },
    {
      id: 'crew',
      title: 'Pilot / Flight Attendant',
      icon: 'flight',
      description: 'View schedule, request time off',
      color: 'purple'
    },
    {
      id: 'admin',
      title: 'Administrator',
      icon: 'shield',
      description: 'Manage flights, users, analytics',
      color: 'red'
    }
  ];

  constructor(private router: Router) {}

  selectRole(roleId: string): void {
    this.selectedRole = roleId;
  }
    getSelectedRoleTitle(): string {
    const role = this.roles.find(r => r.id === this.selectedRole);
    return role ? role.title : '';
  }

  continue(): void {
    if (this.selectedRole) {
      // Navigate to the appropriate portal
      this.router.navigate([`/${this.selectedRole}`]);
    }
  }

}