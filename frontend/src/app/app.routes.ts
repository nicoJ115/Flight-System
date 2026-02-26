import { Routes } from '@angular/router';
import { RoleSelectionComponent } from './role-selection/role-selection.component';
import { CustomerDashboardComponent } from './customer-dashboard/customer-dashboard.component';
import { CrewDashboardComponent } from './crew-dashboard/crew-dashboard.component';
import { AdminDashboardComponentComponent } from './admin-dashboard-component/admin-dashboard-component.component';
import { EmployeeTimeOffComponent } from "./employee-time-off/employee-time-off.component";
import { EmployeeFlightScheduleComponent } from "./employee-flight-schedule/employee-flight-schedule.component";
import { ManageFlightsComponent } from './manage-flights/manage-flights.component';
import { ManageUsersComponent } from './manage-users/manage-users.component';

export const routes: Routes = [
    { path: '', component: RoleSelectionComponent },
    { path: 'customer', component: CustomerDashboardComponent }, // Add later
    { path: 'crew', component: CrewDashboardComponent }, // Add later
    { path: 'admin', component: AdminDashboardComponentComponent }, // Add later
    { path: "crew/time-off", component: EmployeeTimeOffComponent },
    { path: "crew/flight-schedule", component: EmployeeFlightScheduleComponent },
    { path: 'manage-flights', component: ManageFlightsComponent },
    { path: 'manage-users', component: ManageUsersComponent }
];
