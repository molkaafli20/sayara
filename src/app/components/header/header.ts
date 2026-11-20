import { Component, DOCUMENT, afterNextRender, effect, inject, signal } from '@angular/core';
import { IsActiveMatchOptions, RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { CompareService } from '../../services/compare.service';
import { currentPath } from '../../utils/current-path';
import { Logo } from '../logo/logo';

/** Liens de la navigation principale */
const LINKS = [
  { label: 'Accueil', to: '/home' },
  { label: 'Collection', to: '/voitures' },
  { label: 'Comparateur', to: '/comparateur' },
  { label: 'Essai routier', to: '/demande-essai' },
  { label: 'À propos', to: '/about' },
];

/** Le lien est actif si le chemin est identique (les paramètres ?… sont ignorés). */
const EXACT: IsActiveMatchOptions = {
  paths: 'exact',
  queryParams: 'ignored',
  fragment: 'ignored',
  matrixParams: 'ignored',
};
/** « Collection » reste actif aussi sur /voitures/:id */
const SUBSET: IsActiveMatchOptions = { ...EXACT, paths: 'subset' };

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, Logo],
  templateUrl: './header.html',
  host: {
    '(window:scroll)': 'onScroll()',
    '(document:keydown.escape)': 'menuOpen.set(false)',
  },
})
export class Header {
  protected readonly auth = inject(AuthService);
  protected readonly compareService = inject(CompareService);
  private readonly document = inject(DOCUMENT);

  readonly links = LINKS;
  readonly path = currentPath();
  readonly scrolled = signal(false);
  readonly menuOpen = signal(false);

  constructor() {
    afterNextRender(() => this.onScroll());

    // Ferme le menu mobile à chaque changement de page
    effect(() => {
      this.path();
      this.menuOpen.set(false);
    });

    // Bloque le défilement de la page quand le menu mobile est ouvert
    effect(() => {
      this.document.body.style.overflow = this.menuOpen() ? 'hidden' : '';
    });
  }

  matchOptions(to: string): IsActiveMatchOptions {
    return to === '/voitures' ? SUBSET : EXACT;
  }

  onScroll(): void {
    const view = this.document.defaultView;
    if (view) this.scrolled.set(view.scrollY > 26);
  }

  adminLink(): string {
    return this.auth.isAdmin() ? '/admin/dashboard' : '/admin/login';
  }
}
