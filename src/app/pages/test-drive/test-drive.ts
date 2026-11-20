import { Component, computed, inject, OnInit, signal } from '@angular/core';
import {
  email,
  form,
  FormField,
  FormRoot,
  maxLength,
  minLength,
  pattern,
  required,
  validate,
} from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { DemandeService } from '../../services/demande.service';
import { ToastService } from '../../services/toast.service';
import { VoitureService } from '../../services/voiture.service';
import { todayISO } from '../../utils/format';

/** Modèle de données du formulaire de demande d'essai */
interface DemandeForm {
  voitureId: string;
  nom: string;
  telephone: string;
  email: string;
  dateSouhaitee: string;
  message: string;
  consent: boolean;
}

const emptyDemande = (voitureId = ''): DemandeForm => ({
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
  imports: [RouterLink, FormRoot, FormField, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './test-drive.html',
})
export class TestDrive implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly voitureService = inject(VoitureService);
  private readonly demandeService = inject(DemandeService);
  private readonly toast = inject(ToastService);

  readonly voitures = this.voitureService.voitures;
  readonly today = todayISO();

  /* ---------- 1. Modèle de données ---------- */
  readonly demandeModel = signal<DemandeForm>(emptyDemande());

  /* ---------- 2. Modèle de formulaire + règles de validation ---------- */
  readonly demandeForm = form(this.demandeModel, (path) => {
    required(path.voitureId, { message: 'Veuillez sélectionner le véhicule à essayer.' });
    validate(path.voitureId, ({ value }) => {
      const voiture = this.voitureService.findVoiture(value());
      return voiture && !voiture.disponible
        ? { kind: 'reservee', message: 'Ce véhicule est réservé, choisissez-en un autre.' }
        : undefined;
    });
    required(path.nom, { message: 'Le nom est obligatoire.' });
    minLength(path.nom, 3, { message: 'Indiquez votre nom complet (3 caractères minimum).' });
    required(path.telephone, { message: 'Le téléphone est obligatoire.' });
    pattern(path.telephone, /^\+?[0-9][0-9\s.-]{7,}$/, {
      message: 'Saisissez un numéro valide, par exemple +216 22 145 890.',
    });
    email(path.email, { message: 'Cette adresse email semble invalide.' });
    required(path.dateSouhaitee, { message: 'Choisissez une date souhaitée pour votre essai.' });
    validate(path.dateSouhaitee, ({ value }) =>
      value() && value() < todayISO()
        ? { kind: 'datePassee', message: 'La date doit être aujourd’hui ou ultérieure.' }
        : undefined,
    );
    maxLength(path.message, 400, { message: '400 caractères maximum.' });
    required(path.consent, { message: 'Votre accord est nécessaire pour enregistrer la demande.' });
  });

  readonly reference = signal('');
  readonly submitting = signal(false);

  readonly selectedCar = computed(() => this.voitureService.findVoiture(this.demandeModel().voitureId));
  readonly suggestions = computed(() => this.voitures().filter((v) => v.disponible).slice(0, 3));
  readonly firstName = computed(() => this.demandeModel().nom.split(' ')[0]);

  ngOnInit(): void {
    // Voiture choisie depuis une fiche ou le comparateur : /demande-essai?voiture=V-2026-001
    const voitureId = this.activatedRoute.snapshot.queryParamMap.get('voiture');
    if (voitureId) this.demandeForm.voitureId().value.set(voitureId);
  }

  /** Choix rapide d'une voiture dans la colonne de droite */
  chooseCar(id: string): void {
    this.demandeForm.voitureId().value.set(id);
  }

  onSubmit(): void {
    const data = this.demandeModel();
    this.submitting.set(true);
    this.demandeService
      .addDemande({
        voitureId: data.voitureId,
        nom: data.nom.trim(),
        telephone: data.telephone.trim(),
        email: data.email.trim() || undefined,
        dateSouhaitee: data.dateSouhaitee,
        message: data.message.trim() || undefined,
      })
      .subscribe({
        next: (demande) => {
          this.reference.set(demande.id);
          this.submitting.set(false);
          this.toast.notify('Demande envoyée', `Référence ${demande.id} — un conseiller vous répond sous 24 h.`);
        },
        error: () => {
          this.submitting.set(false);
          this.toast.serverError();
        },
      });
  }

  resetForm(): void {
    this.demandeModel.set(emptyDemande());
  }

  newRequest(): void {
    this.resetForm();
    this.reference.set('');
  }
}
