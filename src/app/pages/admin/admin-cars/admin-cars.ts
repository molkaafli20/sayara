import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  applyEach,
  form,
  FormField,
  FormRoot,
  max,
  min,
  minLength,
  pattern,
  required,
} from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Modal } from '../../../components/modal/modal';
import { CARBURANTS, CATEGORIES, HERO_IMAGE, TRANSMISSIONS } from '../../../data/seed';
import { OptionVoiture, Voiture } from '../../../models/models';
import { FORMAT_PIPES } from '../../../pipes/format.pipes';
import { ToastService } from '../../../services/toast.service';
import { VoitureService } from '../../../services/voiture.service';
import { todayISO } from '../../../utils/format';

/** Modèle de données du formulaire d'ajout / de modification (sans l'id, généré automatiquement) */
type VoitureForm = Required<Omit<Voiture, 'id' | 'photos'>>;

const ANNEE_MAX = new Date().getFullYear() + 1;

const emptyVoiture = (): VoitureForm => ({
  marque: '',
  modele: '',
  photo: '',
  prix: 0,
  annee: new Date().getFullYear(),
  carburant: 'Essence',
  description: '',
  disponible: true,
  dateArrivage: todayISO(),
  categorie: 'SUV',
  etat: 'Neuve',
  kilometrage: 0,
  transmission: 'Automatique',
  puissance: 0,
  couleur: '',
  options: [],
});

const fromVoiture = (voiture: Voiture): VoitureForm => ({
  marque: voiture.marque,
  modele: voiture.modele,
  photo: voiture.photo,
  prix: voiture.prix,
  annee: voiture.annee,
  carburant: voiture.carburant,
  description: voiture.description,
  disponible: voiture.disponible,
  dateArrivage: voiture.dateArrivage,
  categorie: voiture.categorie ?? 'SUV',
  etat: voiture.etat ?? 'Occasion',
  kilometrage: voiture.kilometrage ?? 0,
  transmission: voiture.transmission ?? 'Automatique',
  puissance: voiture.puissance ?? 0,
  couleur: voiture.couleur ?? '',
  options: voiture.options.map((option) => ({ ...option })),
});

/** Gestion du catalogue (CRUD) : /admin/voitures */
@Component({
  selector: 'app-admin-cars',
  imports: [RouterLink, FormRoot, FormField, LucideDynamicIcon, Modal, ...FORMAT_PIPES],
  templateUrl: './admin-cars.html',
})
export class AdminCars {
  private readonly voitureService = inject(VoitureService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly carburants = CARBURANTS;
  readonly categories = CATEGORIES;
  readonly transmissions = TRANSMISSIONS;
  readonly maxYear = ANNEE_MAX;
  readonly voitures = this.voitureService.voitures;

  /* ---------- Recherche dans le tableau (Signal Forms) ---------- */
  readonly filtresModel = signal({ search: '', etat: '', dispo: '' });
  readonly filtresForm = form(this.filtresModel);

  /* ---------- Formulaire d'ajout / modification (Signal Forms) ---------- */
  readonly voitureModel = signal<VoitureForm>(emptyVoiture());
  readonly voitureForm = form(this.voitureModel, (path) => {
    required(path.marque, { message: 'La marque est obligatoire.' });
    required(path.modele, { message: 'Le modèle est obligatoire.' });
    required(path.photo, { message: 'La photo est obligatoire.' });
    pattern(path.photo, /^(https?:\/\/|\/).+$/, {
      message: 'Ajoutez une URL valide (https://…) ou un chemin local (/images/…).',
    });
    required(path.prix, { message: 'Le prix est obligatoire.' });
    min(path.prix, 1, { message: 'Le prix doit être supérieur à 0 DT.' });
    required(path.annee, { message: 'L’année est obligatoire.' });
    min(path.annee, 1950, { message: 'Saisissez une année valide (1950 minimum).' });
    max(path.annee, ANNEE_MAX, { message: `L’année ne peut pas dépasser ${ANNEE_MAX}.` });
    required(path.description, { message: 'La description est obligatoire.' });
    minLength(path.description, 30, { message: 'La description doit contenir au moins 30 caractères.' });
    required(path.dateArrivage, { message: 'La date d’arrivage est obligatoire.' });
    min(path.kilometrage, 0, { message: 'Le kilométrage ne peut pas être négatif.' });
    min(path.puissance, 0, { message: 'La puissance ne peut pas être négative.' });
    // Règles appliquées à chaque option du tableau
    applyEach(path.options, (option) => {
      required(option.nom, { message: 'Nom de l’option obligatoire.' });
      min(option.prix, 0, { message: 'Le prix d’une option ne peut pas être négatif.' });
    });
  });

  /* ---------- Fenêtres modales ---------- */
  readonly editorOpen = signal(false);
  readonly editing = signal<Voiture | null>(null);
  readonly toDelete = signal<Voiture | null>(null);

  constructor() {
    // /admin/voitures?action=add ouvre directement le formulaire d'ajout
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      if (params.get('action') === 'add') this.openCreate();
    });
  }

  readonly filtered = computed(() => {
    const { search, etat, dispo } = this.filtresModel();
    const needle = search.trim().toLowerCase();
    return this.voitures().filter((voiture) => {
      const matchesSearch =
        !needle || `${voiture.marque} ${voiture.modele} ${voiture.id}`.toLowerCase().includes(needle);
      const matchesEtat = !etat || voiture.etat === etat;
      const matchesDispo = !dispo || (dispo === 'disponible' ? voiture.disponible : !voiture.disponible);
      return matchesSearch && matchesEtat && matchesDispo;
    });
  });

  readonly availableInView = computed(() => this.filtered().filter((voiture) => voiture.disponible).length);

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = HERO_IMAGE;
  }

  /* ---------- Formulaire ---------- */

  openCreate(): void {
    this.editing.set(null);
    this.voitureModel.set(emptyVoiture());
    this.editorOpen.set(true);
  }

  openEdit(voiture: Voiture): void {
    this.editing.set(voiture);
    this.voitureModel.set(fromVoiture(voiture));
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editing.set(null);
    this.clearAddAction();
  }

  /** Retire ?action=add de l'adresse (navigation par programmation) */
  private clearAddAction(): void {
    if (this.route.snapshot.queryParamMap.get('action') === 'add') {
      this.router.navigate(['/admin/voitures'], { replaceUrl: true });
    }
  }

  /** Création dynamique d'un contrôle : ajoute une ligne d'option */
  onAddOption(): void {
    this.voitureModel.update((voiture) => ({
      ...voiture,
      options: [...voiture.options, { nom: '', prix: 0, inclus: true }],
    }));
  }

  onRemoveOption(index: number): void {
    this.voitureModel.update((voiture) => ({
      ...voiture,
      options: voiture.options.filter((_, i) => i !== index),
    }));
  }

  onSubmit(): void {
    const data = this.voitureModel();
    const editing = this.editing();
    const voiture: Omit<Voiture, 'id'> = {
      ...data,
      marque: data.marque.trim(),
      modele: data.modele.trim(),
      photo: data.photo.trim(),
      description: data.description.trim(),
      couleur: data.couleur.trim() || undefined,
      options: data.options.map((option: OptionVoiture) => ({ ...option, nom: option.nom.trim() })),
      photos: [data.photo.trim(), ...(editing?.photos ?? []).filter((photo) => photo !== data.photo.trim())],
    };

    if (editing) {
      this.voitureService.updateVoiture({ ...voiture, id: editing.id }).subscribe({
        next: () => {
          this.toast.notify('Véhicule mis à jour', 'Les modifications ont bien été enregistrées.');
          this.closeEditor();
        },
        error: () => this.toast.serverError(),
      });
    } else {
      this.voitureService.addVoiture(voiture).subscribe({
        next: (added) => {
          this.toast.notify('Véhicule ajouté', `${added.marque} ${added.modele} est désormais au catalogue.`);
          this.closeEditor();
        },
        error: () => this.toast.serverError(),
      });
    }
  }

  /* ---------- Suppression ---------- */

  confirmDelete(): void {
    const voiture = this.toDelete();
    if (!voiture) return;
    this.voitureService.deleteVoiture(voiture.id).subscribe({
      next: () => this.toast.notify('Véhicule supprimé', 'La fiche a été retirée du catalogue.', 'info'),
      error: () => this.toast.serverError(),
    });
    this.toDelete.set(null);
  }
}
