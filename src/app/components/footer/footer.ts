import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { StoreService } from '../../services/store.service';
import { EMAIL_PATTERN } from '../../utils/format';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, Logo],
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly store = inject(StoreService);

  readonly year = new Date().getFullYear();
  readonly email = signal('');
  readonly error = signal('');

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
    return this.store.isAdmin() ? '/admin/dashboard' : '/admin/login';
  }

  onEmailChange(value: string): void {
    this.email.set(value);
    if (this.error()) this.error.set('');
  }

  subscribe(): void {
    if (!EMAIL_PATTERN.test(this.email().trim())) {
      this.error.set('Veuillez saisir une adresse email valide.');
      return;
    }
    this.error.set('');
    this.store.notify('Inscription confirmée', 'Vous recevrez nos prochaines arrivées en avant-première.');
    this.email.set('');
  }
}
