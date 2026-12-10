import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// pages that need a login
export const authGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.userId() ? true : router.createUrlTree(['/login']);
};

// login page, only when you are not logged in yet
export const guestGuard: CanMatchFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  return auth.userId() ? router.createUrlTree(['/tabs/heute']) : true;
};
