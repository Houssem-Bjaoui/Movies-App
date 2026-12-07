import type { Routes } from '@angular/router';
import { guestGuard } from './core/guards/guest.guard';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'welcome',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'welcome',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/welcome/welcome.page').then((m) => m.WelcomePage),
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'admin-dashboard',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-dashboard/admin-dashboard.page').then((m) => m.AdminDashboardPage),
  },

  {
    path: 'admin-add-movies',
    canActivate: [adminGuard],
    loadComponent: () => import('./features/admin/add-movies/add-movies.page').then((m) => m.AddMoviesPage),
  },

  {
    path: 'movie/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/movies/movie-details/movie-details.page').then((m) => m.MovieDetailsPage),
  },

  {
    path: 'favorites',
    canActivate: [authGuard],
    loadComponent: () => import('./features/movies/favorites/favorites.page').then((m) => m.FavoritesPage),
  },
  {
    path: 'matches',
    canActivate: [authGuard],
    loadComponent: () => import('./features/movies/matches/matches.page').then((m) => m.MatchesPage),
  },
  {
    path: 'matches',
    loadComponent: () => import('./features/movies/matches/matches.page').then((m) => m.MatchesPage),
  },
];
