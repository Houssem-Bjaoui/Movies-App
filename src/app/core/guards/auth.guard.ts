
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserService } from '../services/user.service';

export const authGuard: CanActivateFn = async () => {
  const authService = inject(AuthService);
  const userService = inject(UserService);
  const router = inject(Router);

  // nestenew l'utilisateur connecté
  const currentUser = await authService.waitForAuthState();

  // kn mouch connecté nraj3ouh l welcome
  if (!currentUser) {
    return router.createUrlTree(['/welcome']);
  }

  try {
    // nchoufou kn user actif wala disabled
    const isActive = await userService.isUserActive(currentUser.uid);

    if (isActive) {
      return true;
    }

    // kn diabled na3mlou logout w nraj3ouh l welcome
    await authService.logout();

    return router.createUrlTree(['/welcome']);

  } catch (error) {
    console.error('Error checking user status:', error);

  // kn fama error nraj3ouh l login
    return router.createUrlTree(['/login']);
  }
};
