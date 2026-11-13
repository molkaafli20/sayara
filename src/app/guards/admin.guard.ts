import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { StoreService } from '../services/store.service';

/** Protège les pages /admin/... : redirige vers la page de connexion si besoin. */
export const adminGuard: CanActivateFn = () => {
  const store = inject(StoreService);
  const router = inject(Router);
  return store.isAdmin() ? true : router.createUrlTree(['/admin/login']);
};

/** Empêche un admin déjà connecté de revenir sur la page de connexion. */
export const guestGuard: CanActivateFn = () => {
  const store = inject(StoreService);
  const router = inject(Router);
  return store.isAdmin() ? router.createUrlTree(['/admin/dashboard']) : true;
};
