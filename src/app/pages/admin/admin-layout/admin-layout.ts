import { Component, DOCUMENT, computed, effect, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Logo } from '../../../components/logo/logo';
import { StoreService } from '../../../services/store.service';
import { currentPath } from '../../../utils/current-path';
import { initials } from '../../../utils/format';

const NAV_ITEMS = [
  { label: 'Tableau de bord', to: '/admin/dashboard', icon: 'layout-dashboard' },
  { label: 'Véhicules', to: '/admin/voitures', icon: 'car-front' },
  { label: 'Demandes d’essai', to: '/admin/demandes', icon: 'clipboard-list' },
  { label: 'Mot de passe', to: '/admin/password', icon: 'key-round' },
];

/** Mise en page du back-office : barre latérale + barre du haut + page courante. */
@Component({
  selector: 'app-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideDynamicIcon, Logo],
  templateUrl: './admin-layout.html',
})
export class AdminLayout {
  protected readonly store = inject(StoreService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly navItems = NAV_ITEMS;
  readonly path = currentPath();
  readonly sidebarOpen = signal(false);

  readonly pending = computed(() => this.store.demandes().filter((d) => d.statut === 'en attente').length);
  readonly activeLabel = computed(
    () => NAV_ITEMS.find((item) => item.to === this.path())?.label ?? 'Tableau de bord',
  );
  readonly avatar = computed(() =>
    initials(this.store.sessionEmail()?.split('@')[0]?.replace('.', ' ') ?? 'Admin'),
  );

  constructor() {
    effect(() => {
      this.path();
      this.sidebarOpen.set(false);
    });
    effect(() => {
      this.document.body.style.overflow = this.sidebarOpen() ? 'hidden' : '';
    });
  }

  logout(): void {
    this.store.logout();
    this.router.navigate(['/admin/login']);
  }
}
