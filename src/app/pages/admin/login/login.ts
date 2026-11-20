import { Component, inject, signal } from '@angular/core';
import { email, form, FormField, FormRoot, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Logo } from '../../../components/logo/logo';
import { HERO_IMAGE } from '../../../data/seed';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';

/** Modèle de données du formulaire de connexion */
interface LoginForm {
  email: string;
  motDePasse: string;
}

/** Connexion à l'espace administrateur : /admin/login */
@Component({
  selector: 'app-login',
  imports: [RouterLink, FormRoot, FormField, LucideDynamicIcon, Logo],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly heroImage = HERO_IMAGE;
  readonly year = new Date().getFullYear();

  /* ---------- Formulaire de connexion (Signal Forms) ---------- */
  readonly loginModel = signal<LoginForm>({ email: '', motDePasse: '' });
  readonly loginForm = form(this.loginModel, (path) => {
    required(path.email, { message: 'L’adresse email est obligatoire.' });
    email(path.email, { message: 'Saisissez une adresse email valide.' });
    required(path.motDePasse, { message: 'Le mot de passe est obligatoire.' });
    minLength(path.motDePasse, 6, { message: 'Le mot de passe doit contenir au moins 6 caractères.' });
  });

  readonly showPassword = signal(false);
  readonly formError = signal('');
  readonly submitting = signal(false);

  onSubmit(): void {
    const { email, motDePasse } = this.loginModel();
    this.formError.set('');
    this.submitting.set(true);
    this.auth.login(email, motDePasse).subscribe({
      next: (ok) => {
        this.submitting.set(false);
        if (!ok) {
          this.formError.set('Adresse email ou mot de passe incorrect. Veuillez réessayer.');
          return;
        }
        this.toast.notify('Connexion réussie', 'Bienvenue dans votre espace administrateur SAYARA.');
        // Navigation par programmation vers le tableau de bord
        this.router.navigate(['/admin/dashboard']);
      },
      error: () => {
        this.submitting.set(false);
        this.toast.serverError();
      },
    });
  }

  /** Remplit le formulaire avec le compte de démonstration (mise à jour des champs avec value.set) */
  fillDemo(): void {
    this.loginForm.email().value.set('admin@sayara.tn');
    this.loginForm.motDePasse().value.set('Sayara2026');
    this.formError.set('');
  }
}
