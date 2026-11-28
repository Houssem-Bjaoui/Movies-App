import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // bch na3erfou l'etat de user connecté wale
  const user = await authService.waitForAuthState();

  // nemchiw l home kn connecté
  if (user) {
    return router.createUrlTree(['/home']);
  }

  // sinon yemchi l welcome
  return true;
};