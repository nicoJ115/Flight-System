import { Routes } from '@angular/router';
import { HomePageComponent } from './home-page/home-page.component';
import { CustomerDashboardComponent } from './customer-dashboard/customer-dashboard.component';
import { CrewDashboardComponent } from './crew-dashboard/crew-dashboard.component';
import { AdminDashboardComponentComponent } from './admin-dashboard-component/admin-dashboard-component.component';
import { RequestTimeOffComponent } from './request-time-off/request-time-off.component';
import { EmployeeTimeOffComponent } from "./employee-time-off/employee-time-off.component";
import { EmployeeFlightScheduleComponent } from "./employee-flight-schedule/employee-flight-schedule.component";
import { ManageFlightsComponent } from './manage-flights/manage-flights.component';
import { ManageUsersComponent } from './manage-users/manage-users.component';
import { LoginPageComponent } from './login-page/login-page.component';
import { roleGuard } from './guards/role.guard';
import { BookingsComponent } from './bookings/bookings.component';
import { FlyerMilesComponent } from './flyer-miles/flyer-miles.component';
import { CorporateDashboardComponent } from './corporate-dashboard/corporate-dashboard.component';
import { VouchersComponent } from './vouchers/vouchers.component';
import { AboutUsComponent } from './about-us/about-us.component';

export const routes: Routes = [
    { path: '', component: HomePageComponent },
    { path: 'login', component: LoginPageComponent },
    { path: 'about-us',component: AboutUsComponent},
    { 
      path: 'customer', 
      component: CustomerDashboardComponent,

      canActivate: [roleGuard],
      data: { roles: ['customer'] }
    }, 
    { 
      path: 'customer/bookings', 
      component: BookingsComponent,
      canActivate: [roleGuard],
      data: { roles: ['customer'] }
    },
    { 
      path: 'customer/flyer-miles', 
      component: FlyerMilesComponent,
      canActivate: [roleGuard],
      data: { roles: ['customer'] }
    }, 
    { 
      path: 'crew', 
      component: CrewDashboardComponent,
      canActivate: [roleGuard],
      data: { roles: ['pilot', 'flight_attendant', 'baggage_handler'] }
    }, 
    { 
      path: 'admin', 
      component: AdminDashboardComponentComponent,
      canActivate: [roleGuard],
      data: { roles: ['admin', 'manager'] }
    }, 
    { 
      path: "crew/time-off", 
      component: EmployeeTimeOffComponent,
      canActivate: [roleGuard],
      data: { roles: ['pilot', 'flight_attendant', 'baggage_handler'] }
    },
    { 
      path: "crew/flight-schedule", 
      component: EmployeeFlightScheduleComponent,
      canActivate: [roleGuard],
      data: { roles: ['pilot', 'flight_attendant', 'baggage_handler'] }
    },
    { 
      path: 'admin/manage-flights', 
      component: ManageFlightsComponent,
      canActivate: [roleGuard],
      data: { roles: ['admin', 'manager'] }
    },
    { 
      path: 'admin/manage-users', 
      component: ManageUsersComponent,
      canActivate: [roleGuard],
      data: { roles: ['admin', 'manager'] }
    },
    { 
      path: 'admin/request-time-off', 
      component: RequestTimeOffComponent,
      canActivate: [roleGuard],
      data: { roles: ['admin', 'manager'] }
    },
    {
      path: 'customer/corporate-dashboard', 
      component: CorporateDashboardComponent,
      canActivate: [roleGuard],
      data: { roles: ['customer'] }
    },
    {
      path: 'customer/vouchers',
      component: VouchersComponent,
      canActivate: [roleGuard],
      data: { roles: ['customer'] }
    }
];
