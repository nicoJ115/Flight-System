import { Component, OnInit } from '@angular/core';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";
import { User } from '../models';

type NewUser = Omit<User, 'id' | 'createdAt'> & { password?: string };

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
  userToDelete: string | null = null;

  newUser: NewUser = this.getEmptyUser();

  constructor(private userService: UserService, private router: Router) {}


  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers() {
    this.userService.getAll().subscribe(data => {
      // Map poorly formatted Firebase test data so it conforms to the User model
      const sanitizedData = data.map((u: any) => ({
        ...u,
        firstName: u.firstName || u['First Name'] || '',
        lastName: u.lastName || u['Last Name'] || '',
        phone: u.phone || u['Phone'] || 'N/A',
      }));
      this.users = sanitizedData;
      console.log("Users from Firestore:", sanitizedData);
      this.filteredUsers = sanitizedData;
      this.filterUsers(); // Re-apply filter if data reloads
    });
  }

  filterUsers() {
    if (!this.searchTerm) {
      this.filteredUsers = [...this.users];
      return;
    }
    const term = this.searchTerm.toLowerCase();
    this.filteredUsers = this.users.filter(user => 
      (user.id && user.id.toLowerCase().includes(term)) ||
      (user.firstName && user.firstName.toLowerCase().includes(term)) ||
      (user.lastName && user.lastName.toLowerCase().includes(term)) ||
      (user.role && this.formatRole(user.role).toLowerCase().includes(term)) ||
      (user.email && user.email.toLowerCase().includes(term)) ||
      (user.firstName + ' ' + user.lastName).toLowerCase().includes(term)
    );
  }

  getEmptyUser(): NewUser {
    return {
      email: '',
      password: '',
      role: 'customer',
      firstName: '',
      lastName: '',
      phone: '',
      milePoints: 0,
      savedPaymentInfo: undefined
    };
  }

  async saveUser() {
    try {
      if (!this.newUser.email || !this.newUser.firstName || !this.newUser.lastName) {
        alert("Please fill in all required fields (Email, First Name, Last Name).");
        return;
      }

      // Firebase throws errors if any field is undefined. 
      // We need to clean the object before sending.
      const dataToSave: any = { ...this.newUser };
      Object.keys(dataToSave).forEach(key => {
        if (dataToSave[key] === undefined) {
          delete dataToSave[key];
        }
      });

      if (this.editingUserId) {
        await this.userService.update(this.editingUserId, dataToSave);
        console.log("User updated successfully");
      } else {
        const passwordToUse = dataToSave.password;
        if (!passwordToUse || passwordToUse.length < 6) {
          alert("A password of at least 6 characters is required for new users.");
          return;
        }

        delete dataToSave.password; // do not store password string in firestore document
        
        await this.userService.create({
          ...dataToSave,
          createdAt: new Date(),
          id: '' // Warning: setDoc with empty id will fail unless handled in service
        }, passwordToUse);
        console.log("User created successfully");
      }

      this.closeModal();
      this.loadUsers(); // Refresh the table so the user appears!
    } catch (error: any) {
      console.error("Error saving user: ", error);
      alert("Error saving user: " + (error.message || "Please check that the email is not already in use."));
    }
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

  deleteUser(id: string) {
    this.userToDelete = id;
  }

  async confirmDeleteUser() {
    if (this.userToDelete) {
      try {
        await this.userService.delete(this.userToDelete);
      } catch (error) {
        console.error("Error deleting user:", error);
      } finally {
        this.userToDelete = null;
      }
    }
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
    this.router.navigate(["/"]);
  }

    nav(page: string) {
    this.router.navigate([`/${page}`]);
  }

  formatRole(role: any): string {
    if (!role) return 'None';
    let roleStr = '';
    if (Array.isArray(role)) {
      // Some test data has arrays of role strings
      roleStr = role.map(r => String(r).replace(/['"]+/g, '').trim()).join(', ');
    } else {
      roleStr = String(role);
    }
    const formatted = roleStr.replace(/_/g, ' ');
    return formatted.replace(/\b\w/g, c => c.toUpperCase());
  }

}
