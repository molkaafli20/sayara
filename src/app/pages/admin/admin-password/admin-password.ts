import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, FormRoot, minLength, pattern, required, validate } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../../services/auth.service';
import { ToastService } from '../../../services/toast.service';

/** Modèle de données du formulaire de changement de mot de passe */
interface PasswordForm {
  current: string;
  next: string;
  confirm: string;
}

const emptyPassword = (): PasswordForm => ({ current: '', next: '', confirm: '' });

/** Changement du mot de passe administrateur : /admin/password */
@Component({
  selector: 'app-admin-password',
  imports: [FormRoot, FormField, LucideDynamicIcon],
  templateUrl: './admin-password.html',
})
export class AdminPassword {
  protected readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  /* ---------- Formulaire (Signal Forms) ---------- */
  readonly passwordModel = signal<PasswordForm>(emptyPassword());
  readonly passwordForm = form(this.passwordModel, (path) => {
    required(path.current, { message: 'Saisissez votre mot de passe actuel.' });
    required(path.next, { message: 'Saisissez le nouveau mot de passe.' });
    minLength(path.next, 8, { message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
    pattern(path.next, /^(?=.*[A-Za-z])(?=.*\d).+$/, { message: 'Utilisez au moins une lettre et un chiffre.' });
    required(path.confirm, { message: 'Confirmez le nouveau mot de passe.' });
    // Règle personnalisée : la confirmation doit être identique au nouveau mot de passe
    validate(path.confirm, ({ value, valueOf }) =>
      value() && value() !== valueOf(path.next)
        ? { kind: 'confirmation', message: 'Les deux mots de passe ne correspondent pas.' }
        : undefined,
    );
  });

  readonly show = signal(false);
  readonly formError = signal('');
  readonly success = signal('');

  /** Règles affichées en direct à droite du formulaire */
  readonly rules = computed(() => {
    const { next, confirm } = this.passwordModel();
    return [
      { valid: next.length >= 8, label: 'Au moins 8 caractères' },
      { valid: /[A-Za-z]/.test(next), label: 'Au moins une lettre' },
      { valid: /\d/.test(next), label: 'Au moins un chiffre' },
      { valid: next.length > 0 && next === confirm, label: 'La confirmation correspond' },
    ];
  });

  onSubmit(): void {
    const { current, next } = this.passwordModel();
    this.formError.set('');
    this.success.set('');
    this.auth.changePassword(current, next).subscribe({
      next: () => {
        this.resetForm();
        this.success.set('Mot de passe modifié avec succès.');
        this.toast.notify('Mot de passe modifié', 'Votre nouveau mot de passe est actif.');
      },
      error: (error: unknown) => {
        this.formError.set(
          error instanceof Error && !('status' in error)
            ? error.message
            : 'Serveur indisponible : vérifiez que le serveur JSON est lancé.',
        );
      },
    });
  }

  resetForm(): void {
    this.passwordModel.set(emptyPassword());
  }

  cancel(): void {
    this.resetForm();
    this.formError.set('');
    this.success.set('');
  }
}
