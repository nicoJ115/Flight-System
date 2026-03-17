import { Component, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";
import { User } from '../models';

type NewUser = Omit<User, 'id' | 'createdAt'>;

@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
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
      console.log("Users from Firestore:", data);
      this.filteredUsers = data;
    });
  }

  getEmptyUser(): NewUser {
    return {
      email: '',
      role: 'customer',
      firstName: '',
      lastName: '',
      phone: '',
      milePoints: 0,
      savedPaymentInfo: undefined
    };
  }

  async saveUser() {
    if (this.editingUserId) {
      await this.userService.update(this.editingUserId, this.newUser);
    } else {
      await this.userService.create({
        ...this.newUser,
        createdAt: new Date(),
        id: '' 
      });
    }

    this.closeModal();

  }

  editUser(user: User) {
    this.editingUserId = user.id;
    this.newUser = {
      email: user.email,
      role: user.role,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      milePoints: user.milePoints,
      savedPaymentInfo: user.savedPaymentInfo
    };
    this.showModal = true;
  }

  async deleteUser(id: string) {
    await this.userService.delete(id);
  }
  

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingUserId = null;
    this.newUser = this.getEmptyUser();
  }

    logout() {
    this.router.navigate(["/admin"]);
  }

    nav(page: string) {
    this.router.navigate([`/${page}`]);
  }

}
