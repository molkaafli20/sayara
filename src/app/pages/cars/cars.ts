import { Component, ElementRef, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { form, FormField, FormRoot, min } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { CarCard } from '../../components/car-card/car-card';
import { CARBURANTS, CATEGORIES } from '../../data/seed';
import { VoitureService } from '../../services/voiture.service';

const PAGE_SIZE = 6;

type SortValue = 'recent' | 'prix-asc' | 'prix-desc' | 'annee-desc';

/** Modèle du formulaire de recherche multicritère */
interface Filtres {
  search: string;
  prixMax: number | null;
  marque: string;
  carburant: string;
  etat: string;
  categorie: string;
  tri: SortValue;
}

const emptyFiltres = (): Filtres => ({
  search: '',
  prixMax: null,
  marque: '',
  carburant: '',
  etat: '',
  categorie: '',
  tri: 'recent',
});

interface ActiveChip {
  key: string;
  label: string;
  clear: () => void;
}

/** Catalogue : recherche multicritère, tri et pagination. */
@Component({
  selector: 'app-cars',
  imports: [RouterLink, FormRoot, FormField, LucideDynamicIcon, CarCard],
  templateUrl: './cars.html',
})
export class Cars {
  private readonly voitureService = inject(VoitureService);
  private readonly router = inject(Router);
  private readonly results = viewChild<ElementRef<HTMLElement>>('results');

  readonly carburants = CARBURANTS;
  readonly categories = CATEGORIES;
  readonly voitures = this.voitureService.voitures;

  /* ---------- Formulaire de recherche (Signal Forms) ---------- */
  readonly filtresModel = signal<Filtres>(emptyFiltres());
  readonly filtresForm = form(this.filtresModel, (path) => {
    min(path.prixMax, 0, { message: 'Le prix maximum doit être positif.' });
  });

  /** Page courante : revient automatiquement à 1 dès que les filtres changent (linkedSignal) */
  readonly page = linkedSignal({ source: this.filtresModel, computation: () => 1 });

  constructor() {
    // Les filtres peuvent venir de l'URL : /voitures?marque=BMW&etat=Neuve ...
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        const prixMax = params.get('prixMax');
        this.filtresModel.set({
          ...emptyFiltres(),
          search: params.get('q') ?? '',
          prixMax: prixMax ? Number(prixMax) : null,
          marque: params.get('marque') ?? '',
          carburant: params.get('carburant') ?? '',
          etat: params.get('etat') ?? '',
          categorie: params.get('categorie') ?? '',
        });
      });
  }

  /** Marques présentes dans le catalogue, triées */
  readonly brands = computed(() =>
    Array.from(new Set(this.voitures().map((voiture) => voiture.marque))).sort((a, b) => a.localeCompare(b)),
  );

  /** Voitures filtrées (combinaison de tous les critères) puis triées */
  readonly filtered = computed(() => {
    const filtres = this.filtresModel();
    const needle = filtres.search.trim().toLowerCase();
    const priceCap = filtres.prixMax && filtres.prixMax > 0 ? filtres.prixMax : Number.POSITIVE_INFINITY;

    const result = this.voitures().filter((voiture) => {
      const matchesText =
        !needle ||
        `${voiture.marque} ${voiture.modele} ${voiture.carburant} ${voiture.categorie ?? ''}`
          .toLowerCase()
          .includes(needle);
      const matchesPrice = voiture.prix <= priceCap;
      const matchesMarque = !filtres.marque || voiture.marque === filtres.marque;
      const matchesCarburant = !filtres.carburant || voiture.carburant === filtres.carburant;
      const matchesEtat = !filtres.etat || voiture.etat === filtres.etat;
      const matchesCategorie = !filtres.categorie || voiture.categorie === filtres.categorie;
      return matchesText && matchesPrice && matchesMarque && matchesCarburant && matchesEtat && matchesCategorie;
    });

    return result.sort((a, b) => {
      switch (filtres.tri) {
        case 'prix-asc':
          return a.prix - b.prix;
        case 'prix-desc':
          return b.prix - a.prix;
        case 'annee-desc':
          return b.annee - a.annee;
        default:
          return new Date(b.dateArrivage).getTime() - new Date(a.dateArrivage).getTime();
      }
    });
  });

  /* ---------- Pagination ---------- */
  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.filtered().length / PAGE_SIZE)));
  readonly currentPage = computed(() => Math.min(this.page(), this.totalPages()));
  readonly pages = computed(() => Array.from({ length: this.totalPages() }, (_, index) => index + 1));
  readonly paginated = computed(() => {
    const start = (this.currentPage() - 1) * PAGE_SIZE;
    return this.filtered().slice(start, start + PAGE_SIZE);
  });

  readonly hasFilters = computed(() => {
    const f = this.filtresModel();
    return Boolean(f.search || f.prixMax || f.marque || f.carburant || f.etat || f.categorie);
  });

  /** Petites étiquettes des filtres actifs (cliquables pour les retirer) */
  readonly activeChips = computed<ActiveChip[]>(() => {
    const f = this.filtresModel();
    const chips: ActiveChip[] = [];
    if (f.search) chips.push({ key: 'search', label: `Recherche : ${f.search}`, clear: () => this.filtresForm.search().value.set('') });
    if (f.prixMax) {
      chips.push({
        key: 'prixMax',
        label: `Jusqu’à ${f.prixMax.toLocaleString('fr-FR')} DT`,
        clear: () => this.filtresForm.prixMax().value.set(null),
      });
    }
    if (f.marque) chips.push({ key: 'marque', label: f.marque, clear: () => this.filtresForm.marque().value.set('') });
    if (f.carburant) chips.push({ key: 'carburant', label: f.carburant, clear: () => this.filtresForm.carburant().value.set('') });
    if (f.etat) {
      chips.push({
        key: 'etat',
        label: f.etat === 'Neuve' ? 'Neuves' : 'Occasions',
        clear: () => this.filtresForm.etat().value.set(''),
      });
    }
    if (f.categorie) chips.push({ key: 'categorie', label: f.categorie, clear: () => this.filtresForm.categorie().value.set('') });
    return chips;
  });

  /* ---------- Actions ---------- */

  toggleEtat(value: 'Neuve' | 'Occasion'): void {
    this.filtresForm.etat().value.set(this.filtresModel().etat === value ? '' : value);
  }

  onSubmit(): void {
    this.results()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  reset(): void {
    this.filtresModel.set(emptyFiltres());
    this.router.navigate(['/voitures']);
  }
}
