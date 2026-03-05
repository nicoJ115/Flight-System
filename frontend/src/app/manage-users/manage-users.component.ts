import { Component, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";
import { User } from '../models';

type NewUser = Omit<User, 'id' | 'createdAt'>;

@Component({
  selector: 'app-manage-users',
  imports: [],
  templateUrl: './manage-users.component.html',
  styleUrl: './manage-users.component.css'
})
export class ManageUsersComponent implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];

  searchTerm = '';
  showModal = false;
  editingUserId: string | null = null;

  newUser: NewUser = this.getEmptyUser();

  constructor(private userService: UserService, private router: Router) {}


  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAll().subscribe(data => {
      this.users = data;
      this.filteredUsers = data;
    });
  }

  getEmptyUser(): NewUser {
    return {
      id: '',
      origin: '',
      destination: '',
      departureTime: new Date(),
      arrivalTime: new Date(),
      status: 'scheduled',
      aircraftType: '',
      totalSeats: 0,
      availableSeats: 0,
      price: 0,
      layovers: []
    };
  }

  export interface User {
  id: string;
  email: string;
  role: 'customer' | 'admin' | 'manager' | 'pilot' | 'flight_attendant' | 'baggage_handler';
  firstName: string;
  lastName: string;
  phone: string;
  milePoints: number;
  savedPaymentInfo?: {
    cardLast4: string;
    cardBrand: string;
    billingAddress: string;
  };
  createdAt: Date;
}
}
