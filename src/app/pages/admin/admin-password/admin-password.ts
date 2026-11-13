import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Modal } from '../../../components/modal/modal';
import { StoreService } from '../../../services/store.service';

interface PasswordErrors {
  current?: string;
  next?: string;
  confirm?: string;
  form?: string;
}

/** Changement du mot de passe administrateur : /admin/password */
@Component({
  selector: 'app-admin-password',
  imports: [FormsModule, LucideDynamicIcon, Modal],
  templateUrl: './admin-password.html',
})
export class AdminPassword {
  protected readonly store = inject(StoreService);

  readonly current = signal('');
  readonly next = signal('');
  readonly confirm = signal('');
  readonly show = signal(false);
  readonly errors = signal<PasswordErrors>({});
  readonly success = signal('');
  readonly resetOpen = signal(false);

  /** Règles affichées en direct à droite du formulaire */
  readonly rules = computed(() => {
    const next = this.next();
    return [
      { valid: next.length >= 8, label: 'Au moins 8 caractères' },
      { valid: /[A-Za-z]/.test(next), label: 'Au moins une lettre' },
      { valid: /\d/.test(next), label: 'Au moins un chiffre' },
      { valid: next.length > 0 && next === this.confirm(), label: 'La confirmation correspond' },
    ];
  });

  onChange(field: 'current' | 'next' | 'confirm', value: string): void {
    this[field].set(value);
    this.errors.update((previous) => ({ ...previous, [field]: undefined, form: undefined }));
    this.success.set('');
  }

  onSubmit(): void {
    const current = this.current();
    const next = this.next();
    const confirm = this.confirm();
    const nextErrors: PasswordErrors = {};
    if (!current) nextErrors.current = 'Saisissez votre mot de passe actuel.';
    if (next.length < 8) nextErrors.next = 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
    else if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) {
      nextErrors.next = 'Utilisez au moins une lettre et un chiffre.';
    }
    if (!confirm) nextErrors.confirm = 'Confirmez le nouveau mot de passe.';
    else if (next !== confirm) nextErrors.confirm = 'Les deux mots de passe ne correspondent pas.';
    this.errors.set(nextErrors);
    this.success.set('');
    if (Object.keys(nextErrors).length > 0) return;

    const result = this.store.changePassword(current, next);
    if (!result.ok) {
      this.errors.set({
        form: result.message,
        current: result.message.includes('actuel') ? result.message : undefined,
      });
      return;
    }
    this.current.set('');
    this.next.set('');
    this.confirm.set('');
    this.success.set(result.message);
  }

  cancel(): void {
    this.current.set('');
    this.next.set('');
    this.confirm.set('');
    this.errors.set({});
    this.success.set('');
  }

  restoreDemo(): void {
    this.store.resetDemo();
    this.resetOpen.set(false);
    this.store.notify('Données restaurées', 'Le catalogue de démonstration est de nouveau en place.', 'success');
  }
}
