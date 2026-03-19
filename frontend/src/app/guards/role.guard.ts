import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth, user } from '@angular/fire/auth';
import { UserService } from '../services/user.service';
import { firstValueFrom } from 'rxjs';

export const roleGuard: CanActivateFn = async (route, state) => {
  const auth = inject(Auth);
  const userService = inject(UserService);
  const router = inject(Router);

  // 1. Check if user is authenticated via Firebase
  const authUser = await firstValueFrom(user(auth));

  if (!authUser || !authUser.email) {
    // Not logged in, redirect to login page
    return router.parseUrl('/');
  }

  // 2. Fetch the user configuration from Firestore to check roles
  try {
    const dbUser = await userService.getUserByEmail(authUser.email);

    if (dbUser && dbUser.role) {
      // 3. Check if the user's role is allowed for the requested route
      const allowedRoles = route.data['roles'] as Array<string>;

      if (allowedRoles && allowedRoles.includes(dbUser.role)) {
        return true; // Access granted
      } else {
        // Logged in, but unauthorized for this page
        console.warn(`Access Denied: User role '${dbUser.role}' is not in allowed roles: [${allowedRoles?.join(', ')}]`);
        return router.parseUrl('/'); // Redirect to login or a designated "unauthorized" page
      }
    } else {
       console.warn('Access Denied: User profile not found in database or role is missing.');
       return router.parseUrl('/');
    }
  } catch (error) {
    console.error('Error verifying user role in guard:', error);
    return router.parseUrl('/');
  }
};
