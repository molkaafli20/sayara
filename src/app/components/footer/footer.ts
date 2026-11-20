import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Logo } from '../logo/logo';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, FormRoot, FormField, LucideDynamicIcon, Logo],
  templateUrl: './footer.html',
})
export class Footer {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly year = new Date().getFullYear();

  /* ---------- Formulaire newsletter (Signal Forms) ---------- */
  readonly newsletterModel = signal({ email: '' });
  readonly newsletterForm = form(this.newsletterModel, (path) => {
    required(path.email, { message: 'Veuillez saisir votre adresse email.' });
    email(path.email, { message: 'Veuillez saisir une adresse email valide.' });
  });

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

  onSubscribe(): void {
    this.toast.notify('Inscription confirmée', 'Vous recevrez nos prochaines arrivées en avant-première.');
    this.newsletterModel.set({ email: '' });
  }
}
