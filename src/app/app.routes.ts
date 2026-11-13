import { Routes } from '@angular/router';
import { adminGuard, guestGuard } from './guards/admin.guard';
import { PublicLayout } from './layouts/public-layout';
import { Home } from './pages/home/home';
import { Cars } from './pages/cars/cars';
import { CarDetail } from './pages/car-detail/car-detail';
import { Compare } from './pages/compare/compare';
import { TestDrive } from './pages/test-drive/test-drive';
import { About } from './pages/about/about';
import { NotFound } from './pages/not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  /* ---------- Back office (protégé par adminGuard, chargé à la demande) ---------- */
  {
    path: 'admin/login',
    loadComponent: () => import('./pages/admin/login/login').then((m) => m.Login),
    canActivate: [guestGuard],
    title: 'SAYARA.TN — Espace administrateur',
  },
  {
    path: 'admin',
    loadComponent: () => import('./pages/admin/admin-layout/admin-layout').then((m) => m.AdminLayout),
    canActivate: [adminGuard],
    title: 'SAYARA.TN — Espace administrateur',
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/admin/dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'voitures',
        loadComponent: () => import('./pages/admin/admin-cars/admin-cars').then((m) => m.AdminCars),
      },
      {
        path: 'demandes',
        loadComponent: () => import('./pages/admin/admin-requests/admin-requests').then((m) => m.AdminRequests),
      },
      {
        path: 'password',
        loadComponent: () => import('./pages/admin/admin-password/admin-password').then((m) => m.AdminPassword),
      },
      { path: '**', redirectTo: 'dashboard' },
    ],
  },

  /* ---------- Front office (header + footer) ---------- */
  {
    path: '',
    component: PublicLayout,
    children: [
      { path: 'home', component: Home, title: 'SAYARA.TN — Showroom automobile de prestige en Tunisie' },
      { path: 'voitures', component: Cars, title: 'SAYARA.TN — Collection automobile' },
      { path: 'voitures/:id', component: CarDetail, title: 'SAYARA.TN — Collection automobile' },
      { path: 'comparateur', component: Compare, title: 'SAYARA.TN — Comparateur de voitures' },
      { path: 'demande-essai', component: TestDrive, title: 'SAYARA.TN — Réserver un essai' },
      { path: 'about', component: About, title: 'SAYARA.TN — À propos' },
      { path: '**', component: NotFound, title: 'SAYARA.TN — Showroom automobile' },
    ],
  },
];
