import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.page').then((m) => m.RegisterPage),
  },
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'schedule',
    loadComponent: () => import('./schedule/schedule.page').then((m) => m.SchedulePage),
  },
  {
    path: 'reservations',
    loadComponent: () => import('./reservations/reservations.page').then((m) => m.ReservationsPage),
  },
  {
    path: 'payments',
    loadComponent: () => import('./payments/payments.page').then((m) => m.PaymentsPage),
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.page').then((m) => m.ProfilePage),
  },
  {
    path: 'confirmation',
    loadComponent: () => import('./confirmation/confirmation.page').then((m) => m.ConfirmationPage),
  },
  {
    path: 'admin-dashboard',
    loadComponent: () => import('./admin-dashboard/admin-dashboard.page').then((m) => m.AdminDashboardPage),
  },
  {
    path: 'admin-users',
    loadComponent: () => import('./admin-users/admin-users.page').then((m) => m.AdminUsersPage),
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
];
