
import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { StaffService } from '../services/staff.service';
import { TimeOffRequest, User } from '../models';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: "app-employee-time-off",
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./employee-time-off.component.html",
  styleUrl: "./employee-time-off.component.css",
})
export class EmployeeTimeOffComponent {
  private fb = inject(FormBuilder);
  private timeOffService = inject(StaffService);

  timeOffRequests$!: Observable<TimeOffRequest[]>;
  currentUserId = '';
  submitSuccess = false;
  submitError = '';

  form: FormGroup = this.fb.group({
    requestType: ['', Validators.required],
    startDate:   ['', Validators.required],
    endDate:     ['', Validators.required],
  });

  ngOnInit(): void {
    const user: User = JSON.parse(localStorage.getItem('currentUser') || '{}');

      if (!user) {
        return;
      }
    this.currentUserId = user.id;
    this.timeOffRequests$ = this.timeOffService.getTimeOffByStaff(this.currentUserId);
    this.getTimeOffRequests();
  }

  constructor(private router: Router) {}

  async onSubmit(): Promise<void> {
    if (this.form.invalid) return;

    const { requestType, startDate, endDate } = this.form.value;

    const request: Omit<TimeOffRequest, 'id'> = {
      staffId:    this.currentUserId,
      startDate:  new Date(startDate),
      endDate:    new Date(endDate),
      status:     'pending',
      reason:     requestType,
      reviewedBy: null,
      createdAt:  new Date(),
    };

    try {
      await this.timeOffService.createTimeOffRequest(request);
      this.submitSuccess = true;
      this.submitError = '';
      this.form.reset();
    } catch (e) {
      this.submitError = 'Failed to submit request. Please try again.';
      this.submitSuccess = false;
    }
  }

  

  dashboard(): void {
    this.router.navigate(["/crew"]);
  }
  flightScheduled(): void {
    this.router.navigate(["/crew/flight-schedule"]);
  }
  Timeoff(): void {
    this.router.navigate(["/crew/time-off"]);
  }

  logout(): void {
    this.router.navigate(["/"]);
  }
  getTimeOffRequests(): void {
  this.timeOffService.getTimeOffByStaff(this.currentUserId).subscribe((requests: any) => {
    console.log('Time off requests:', requests);
    });
  }

  formatDate(date: any): string {
    if (!date) return '';
    
    const d = date instanceof Date ? date : new Date(date);
    return d.toLocaleDateString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric'
    });
  }
  
}
