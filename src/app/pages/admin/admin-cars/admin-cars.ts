import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Modal } from '../../../components/modal/modal';
import { CARBURANTS, CATEGORIES, HERO_IMAGE, TRANSMISSIONS } from '../../../data/seed';
import { OptionVoiture, Voiture } from '../../../models/models';
import { FORMAT_PIPES } from '../../../pipes/format.pipes';
import { StoreService } from '../../../services/store.service';
import { todayISO } from '../../../utils/format';

/** Valeurs du formulaire (les nombres sont saisis comme texte) */
interface CarFormState {
  marque: string;
  modele: string;
  photo: string;
  prix: string;
  annee: string;
  carburant: string;
  description: string;
  disponible: boolean;
  dateArrivage: string;
  categorie: string;
  etat: 'Neuve' | 'Occasion';
  kilometrage: string;
  transmission: string;
  puissance: string;
  couleur: string;
  options: OptionVoiture[];
}

type CarFormErrors = Partial<Record<keyof CarFormState, string>>;

const emptyForm = (): CarFormState => ({
  marque: '',
  modele: '',
  photo: '',
  prix: '',
  annee: String(new Date().getFullYear()),
  carburant: 'Essence',
  description: '',
  disponible: true,
  dateArrivage: todayISO(),
  categorie: 'SUV',
  etat: 'Neuve',
  kilometrage: '0',
  transmission: 'Automatique',
  puissance: '',
  couleur: '',
  options: [],
});

const fromVoiture = (voiture: Voiture): CarFormState => ({
  marque: voiture.marque,
  modele: voiture.modele,
  photo: voiture.photo,
  prix: String(voiture.prix),
  annee: String(voiture.annee),
  carburant: voiture.carburant,
  description: voiture.description,
  disponible: voiture.disponible,
  dateArrivage: voiture.dateArrivage,
  categorie: voiture.categorie ?? 'SUV',
  etat: voiture.etat ?? 'Occasion',
  kilometrage: String(voiture.kilometrage ?? 0),
  transmission: voiture.transmission ?? 'Automatique',
  puissance: String(voiture.puissance ?? ''),
  couleur: voiture.couleur ?? '',
  options: voiture.options.map((option) => ({ ...option })),
});

/** Gestion du catalogue (CRUD) : /admin/voitures */
@Component({
  selector: 'app-admin-cars',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, Modal, ...FORMAT_PIPES],
  templateUrl: './admin-cars.html',
})
export class AdminCars {
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly carburants = CARBURANTS;
  readonly categories = CATEGORIES;
  readonly transmissions = TRANSMISSIONS;
  readonly maxYear = new Date().getFullYear() + 1;
  readonly voitures = this.store.voitures;

  /* ---------- Filtres du tableau ---------- */
  readonly search = signal('');
  readonly filterEtat = signal('');
  readonly filterDispo = signal('');

  /* ---------- Fenêtres modales ---------- */
  readonly editorOpen = signal(false);
  readonly editing = signal<Voiture | null>(null);
  readonly form = signal<CarFormState>(emptyForm());
  readonly errors = signal<CarFormErrors>({});
  readonly toDelete = signal<Voiture | null>(null);

  constructor() {
    // /admin/voitures?action=add ouvre directement le formulaire d'ajout
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      if (params.get('action') === 'add') this.openCreate();
    });
  }

  readonly filtered = computed(() => {
    const needle = this.search().trim().toLowerCase();
    const etat = this.filterEtat();
    const dispo = this.filterDispo();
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

  setField<K extends keyof CarFormState>(field: K, value: CarFormState[K]): void {
    this.form.update((previous) => ({ ...previous, [field]: value }));
    this.errors.update((previous) => ({ ...previous, [field]: undefined }));
  }

  openCreate(): void {
    this.editing.set(null);
    this.form.set(emptyForm());
    this.errors.set({});
    this.editorOpen.set(true);
  }

  openEdit(voiture: Voiture): void {
    this.editing.set(voiture);
    this.form.set(fromVoiture(voiture));
    this.errors.set({});
    this.editorOpen.set(true);
  }

  closeEditor(): void {
    this.editorOpen.set(false);
    this.editing.set(null);
    this.clearAddAction();
  }

  /** Retire ?action=add de l'adresse */
  private clearAddAction(): void {
    if (this.route.snapshot.queryParamMap.get('action') === 'add') {
      this.router.navigate(['/admin/voitures'], { replaceUrl: true });
    }
  }

  addOption(): void {
    this.form.update((previous) => ({
      ...previous,
      options: [...previous.options, { nom: '', prix: 0, inclus: true }],
    }));
  }

  updateOption(index: number, changes: Partial<OptionVoiture>): void {
    this.form.update((previous) => ({
      ...previous,
      options: previous.options.map((option, i) => (i === index ? { ...option, ...changes } : option)),
    }));
  }

  removeOption(index: number): void {
    this.form.update((previous) => ({
      ...previous,
      options: previous.options.filter((_, i) => i !== index),
    }));
  }

  submit(): void {
    const form = this.form();
    const nextErrors: CarFormErrors = {};
    if (!form.marque.trim()) nextErrors.marque = 'La marque est obligatoire.';
    if (!form.modele.trim()) nextErrors.modele = 'Le modèle est obligatoire.';
    if (!form.photo.trim() || !/^(https?:\/\/|\/)/i.test(form.photo.trim())) {
      nextErrors.photo = 'Ajoutez une URL de photo valide (https://…) ou un chemin local.';
    }
    if (!form.prix || Number(form.prix) <= 0) nextErrors.prix = 'Indiquez un prix supérieur à 0.';
    const year = Number(form.annee);
    if (!year || year < 1950 || year > new Date().getFullYear() + 1) {
      nextErrors.annee = 'Saisissez une année valide.';
    }
    if (form.description.trim().length < 30) {
      nextErrors.description = 'La description doit contenir au moins 30 caractères.';
    }
    if (!form.dateArrivage) nextErrors.dateArrivage = 'La date d’arrivage est obligatoire.';
    if (Number(form.kilometrage) < 0 || form.kilometrage === '') {
      nextErrors.kilometrage = 'Indiquez un kilométrage valide.';
    }
    if (form.options.some((option) => !option.nom.trim())) {
      nextErrors.options = 'Chaque ligne d’option doit avoir un nom, ou être supprimée.';
    }
    if (form.options.some((option) => Number(option.prix) < 0)) {
      nextErrors.options = 'Le prix d’une option ne peut pas être négatif.';
    }

    this.errors.set(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      this.store.notify('Formulaire à corriger', 'Certains champs obligatoires sont incomplets.', 'error');
      return;
    }

    const editing = this.editing();
    const payload: Omit<Voiture, 'id'> = {
      marque: form.marque.trim(),
      modele: form.modele.trim(),
      photo: form.photo.trim(),
      prix: Number(form.prix),
      annee: year,
      carburant: form.carburant,
      description: form.description.trim(),
      disponible: form.disponible,
      dateArrivage: form.dateArrivage,
      categorie: form.categorie,
      etat: form.etat,
      kilometrage: Number(form.kilometrage),
      transmission: form.transmission,
      puissance: Number(form.puissance) || 0,
      couleur: form.couleur.trim() || undefined,
      options: form.options.map((option) => ({
        nom: option.nom.trim(),
        prix: Number(option.prix) || 0,
        inclus: option.inclus,
      })),
      photos: [form.photo.trim(), ...(editing?.photos ?? []).filter((photo) => photo !== form.photo.trim())],
    };

    if (editing) {
      this.store.updateVoiture(editing.id, payload);
    } else {
      this.store.addVoiture(payload);
    }
    this.editorOpen.set(false);
    this.editing.set(null);
    this.clearAddAction();
  }

  /* ---------- Suppression ---------- */

  confirmDelete(): void {
    const voiture = this.toDelete();
    if (!voiture) return;
    this.store.deleteVoiture(voiture.id);
    this.toDelete.set(null);
  }
}
