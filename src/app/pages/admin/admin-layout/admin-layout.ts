import { Component, DOCUMENT, computed, effect, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Logo } from '../../../components/logo/logo';
import { AuthService } from '../../../services/auth.service';
import { DemandeService } from '../../../services/demande.service';
import { ToastService } from '../../../services/toast.service';
import { VoitureService } from '../../../services/voiture.service';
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
export class AdminLayout implements OnInit {
  protected readonly auth = inject(AuthService);
  private readonly voitureService = inject(VoitureService);
  private readonly demandeService = inject(DemandeService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);

  readonly navItems = NAV_ITEMS;
  readonly path = currentPath();
  readonly sidebarOpen = signal(false);

  readonly pending = computed(() => this.demandeService.demandes().filter((d) => d.statut === 'en attente').length);
  readonly activeLabel = computed(
    () => NAV_ITEMS.find((item) => item.to === this.path())?.label ?? 'Tableau de bord',
  );
  readonly avatar = computed(() =>
    initials(this.auth.email()?.split('@')[0]?.replace('.', ' ') ?? 'Admin'),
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

  /** Chargement des voitures et des demandes depuis le serveur JSON pour tout le back-office */
  ngOnInit(): void {
    this.voitureService.getVoitures().subscribe({ error: () => this.toast.serverError() });
    this.demandeService.getDemandes().subscribe({ error: () => this.toast.serverError() });
  }

  logout(): void {
    this.auth.logout();
    this.toast.notify('Déconnexion', 'Vous avez quitté votre espace administrateur.', 'info');
    this.router.navigate(['/admin/login']);
  }
}
