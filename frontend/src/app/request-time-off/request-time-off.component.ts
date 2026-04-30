import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OnInit } from '@angular/core';
import { StaffService } from '../services/staff.service';
import { UserService } from '../services/user.service';
import { Router } from '@angular/router';

import { AdminNavbarComponent } from '../admin-navbar/admin-navbar.component';

@Component({
  selector: 'app-request-time-off',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
  templateUrl: './request-time-off.component.html',
  styleUrl: './request-time-off.component.css'
})
export class RequestTimeOffComponent implements OnInit {
  timeOffRequests: any[] = [];
  selectedRequest: any = null;
  selectedStaff: any = null;
  filterStatus: 'all' | 'pending' | 'approved' | 'denied' = 'all';
  filteredRequests: any[] = [];
  userMap: { [id: string]: any } = {};

  constructor(private staffService: StaffService, private userService: UserService, private router: Router) {}

  ngOnInit(): void {
    this.loadTimeOffRequests();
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
    console.log("Rejecting request:", this.selectedRequest);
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

