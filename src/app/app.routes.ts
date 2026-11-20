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
import { Login } from './pages/admin/login/login';
import { AdminLayout } from './pages/admin/admin-layout/admin-layout';
import { Dashboard } from './pages/admin/dashboard/dashboard';
import { AdminCars } from './pages/admin/admin-cars/admin-cars';
import { AdminRequests } from './pages/admin/admin-requests/admin-requests';
import { AdminPassword } from './pages/admin/admin-password/admin-password';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },

  /* ---------- Back office (routes enfants protégées par adminGuard) ---------- */
  {
    path: 'admin/login',
    component: Login,
    canActivate: [guestGuard],
    title: 'SAYARA.TN — Espace administrateur',
  },
  {
    path: 'admin',
    component: AdminLayout,
    canActivate: [adminGuard],
    title: 'SAYARA.TN — Espace administrateur',
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', title: 'SAYARA.TN — Tableau de bord', component: Dashboard },
      { path: 'voitures', title: 'SAYARA.TN — Véhicules', component: AdminCars },
      { path: 'demandes', title: 'SAYARA.TN — Demandes d’essai', component: AdminRequests },
      { path: 'password', title: 'SAYARA.TN — Mot de passe', component: AdminPassword },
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
