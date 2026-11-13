import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Logo } from '../../../components/logo/logo';
import { HERO_IMAGE } from '../../../data/seed';
import { StoreService } from '../../../services/store.service';
import { EMAIL_PATTERN } from '../../../utils/format';

interface LoginErrors {
  email?: string;
  password?: string;
}

/** Connexion à l'espace administrateur : /admin/login */
@Component({
  selector: 'app-login',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, Logo],
  templateUrl: './login.html',
})
export class Login {
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);

  readonly heroImage = HERO_IMAGE;
  readonly year = new Date().getFullYear();

  readonly email = signal('');
  readonly password = signal('');
  readonly showPassword = signal(false);
  readonly errors = signal<LoginErrors>({});
  readonly formError = signal('');
  readonly submitting = signal(false);

  onEmailChange(value: string): void {
    this.email.set(value);
    this.errors.update((previous) => ({ ...previous, email: undefined }));
    this.formError.set('');
  }

  onPasswordChange(value: string): void {
    this.password.set(value);
    this.errors.update((previous) => ({ ...previous, password: undefined }));
    this.formError.set('');
  }

  onSubmit(): void {
    const nextErrors: LoginErrors = {};
    if (!EMAIL_PATTERN.test(this.email().trim())) {
      nextErrors.email = 'Saisissez une adresse email valide.';
    }
    if (this.password().length < 6) {
      nextErrors.password = 'Le mot de passe doit contenir au moins 6 caractères.';
    }
    this.errors.set(nextErrors);
    this.formError.set('');
    if (Object.keys(nextErrors).length > 0) return;

    this.submitting.set(true);
    setTimeout(() => {
      const result = this.store.login(this.email(), this.password());
      this.submitting.set(false);
      if (!result.ok) {
        this.formError.set(result.message);
        return;
      }
      this.router.navigate(['/admin/dashboard']);
    }, 300);
  }

  /** Remplit le formulaire avec le compte de démonstration */
  fillDemo(): void {
    this.email.set('admin@sayara.tn');
    this.password.set('Sayara2026');
    this.errors.set({});
    this.formError.set('');
  }
}
