import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, LucideDynamicIcon, Logo],
  templateUrl: './footer.html',
})
export class Footer {
  private readonly auth = inject(AuthService);

  readonly year = new Date().getFullYear();

  readonly links = [
    { label: 'La collection', to: '/voitures', query: {} },
    { label: 'Voitures neuves', to: '/voitures', query: { etat: 'Neuve' } },
    { label: 'Voitures d’occasion', to: '/voitures', query: { etat: 'Occasion' } },
    { label: 'Comparateur', to: '/comparateur', query: {} },
    { label: 'Demande d’essai', to: '/demande-essai', query: {} },
  ];

  readonly showroomLinks = [
    { label: 'À propos de SAYARA', to: '/about' },
    { label: 'Pourquoi nous choisir', to: '/about' },
    { label: 'Prendre rendez-vous', to: '/demande-essai' },
  ];

  adminLink(): string {
    return this.auth.isAdmin() ? '/admin/dashboard' : '/admin/login';
  }
}
