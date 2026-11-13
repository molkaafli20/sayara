import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';
import { EMAIL_PATTERN, todayISO } from '../../utils/format';

interface FormState {
  voitureId: string;
  nom: string;
  telephone: string;
  email: string;
  dateSouhaitee: string;
  message: string;
  consent: boolean;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const initialForm = (voitureId = ''): FormState => ({
  voitureId,
  nom: '',
  telephone: '',
  email: '',
  dateSouhaitee: '',
  message: '',
  consent: false,
});

/** Formulaire de demande d'essai routier : /demande-essai?voiture=V-2026-001 */
@Component({
  selector: 'app-test-drive',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './test-drive.html',
})
export class TestDrive {
  private readonly store = inject(StoreService);

  readonly voitures = this.store.voitures;
  readonly today = todayISO();

  readonly form = signal<FormState>(initialForm(this.preselectedId()));
  readonly errors = signal<FormErrors>({});
  readonly reference = signal('');
  readonly submitting = signal(false);

  readonly selectedCar = computed(() => this.store.getVoiture(this.form().voitureId));
  readonly suggestions = computed(() => this.voitures().slice(0, 3));
  readonly firstName = computed(() => this.form().nom.split(' ')[0]);

  /** Voiture choisie depuis une fiche ou le comparateur (seulement si disponible) */
  private preselectedId(): string {
    const id = inject(ActivatedRoute).snapshot.queryParamMap.get('voiture') ?? '';
    return this.store.voitures().some((voiture) => voiture.id === id && voiture.disponible) ? id : '';
  }

  setField<K extends keyof FormState>(field: K, value: FormState[K]): void {
    this.form.update((previous) => ({ ...previous, [field]: value }));
    this.errors.update((previous) => ({ ...previous, [field]: undefined }));
  }

  private validate(): FormErrors {
    const form = this.form();
    const next: FormErrors = {};
    if (!form.voitureId) next.voitureId = 'Veuillez sélectionner le véhicule à essayer.';
    if (form.nom.trim().length < 3) next.nom = 'Indiquez votre nom complet (3 caractères minimum).';
    if (!/^[0-9+()\s.-]{8,}$/.test(form.telephone.trim()) || form.telephone.replace(/\D/g, '').length < 8) {
      next.telephone = 'Saisissez un numéro tunisien valide, par exemple +216 22 145 890.';
    }
    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      next.email = 'Cette adresse email semble invalide.';
    }
    if (!form.dateSouhaitee) {
      next.dateSouhaitee = 'Choisissez une date souhaitée pour votre essai.';
    } else if (form.dateSouhaitee < todayISO()) {
      next.dateSouhaitee = 'La date doit être aujourd’hui ou ultérieure.';
    }
    if (!form.consent) {
      next.consent = 'Votre accord est nécessaire pour enregistrer la demande.';
    }
    return next;
  }

  onSubmit(): void {
    const nextErrors = this.validate();
    this.errors.set(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      this.store.notify('Formulaire incomplet', 'Vérifiez les champs signalés puis réessayez.', 'error');
      return;
    }

    this.submitting.set(true);
    setTimeout(() => {
      const form = this.form();
      const demande = this.store.addDemande({
        voitureId: form.voitureId,
        nom: form.nom.trim(),
        telephone: form.telephone.trim(),
        email: form.email.trim() || undefined,
        dateSouhaitee: form.dateSouhaitee,
        message: form.message.trim() || undefined,
      });
      this.reference.set(demande.id);
      this.submitting.set(false);
      this.store.notify('Demande envoyée', `Référence ${demande.id} — un conseiller vous répond sous 24 h.`, 'success');
    }, 380);
  }

  clearForm(): void {
    this.form.set(initialForm());
    this.errors.set({});
  }

  newRequest(): void {
    this.form.set(initialForm());
    this.reference.set('');
  }
}
