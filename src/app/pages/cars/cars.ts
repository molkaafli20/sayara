import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { CarCard } from '../../components/car-card/car-card';
import { CARBURANTS, CATEGORIES } from '../../data/seed';
import { StoreService } from '../../services/store.service';

const PAGE_SIZE = 6;

type SortValue = 'recent' | 'prix-asc' | 'prix-desc' | 'annee-desc';

interface ActiveChip {
  key: string;
  label: string;
  clear: () => void;
}

/** Catalogue : recherche multicritère, tri et pagination. */
@Component({
  selector: 'app-cars',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, CarCard],
  templateUrl: './cars.html',
})
export class Cars {
  private readonly store = inject(StoreService);
  private readonly router = inject(Router);
  private readonly results = viewChild<ElementRef<HTMLElement>>('results');

  readonly carburants = CARBURANTS;
  readonly categories = CATEGORIES;
  readonly voitures = this.store.voitures;

  /* ---------- Filtres ---------- */
  readonly search = signal('');
  readonly maxPrice = signal('');
  readonly marque = signal('');
  readonly carburant = signal('');
  readonly etat = signal('');
  readonly categorie = signal('');
  readonly sort = signal<SortValue>('recent');
  readonly page = signal(1);

  constructor() {
    // Les filtres peuvent venir de l'URL : /voitures?marque=BMW&etat=Neuve ...
    inject(ActivatedRoute)
      .queryParamMap.pipe(takeUntilDestroyed())
      .subscribe((params) => {
        this.search.set(params.get('q') ?? '');
        this.maxPrice.set(params.get('prixMax') ?? '');
        this.marque.set(params.get('marque') ?? '');
        this.carburant.set(params.get('carburant') ?? '');
        this.etat.set(params.get('etat') ?? '');
        this.categorie.set(params.get('categorie') ?? '');
        this.page.set(1);
      });
  }

  /** Marques présentes dans le catalogue, triées */
  readonly brands = computed(() =>
    Array.from(new Set(this.voitures().map((voiture) => voiture.marque))).sort((a, b) =>
      a.localeCompare(b),
    ),
  );

  /** Voitures filtrées puis triées */
  readonly filtered = computed(() => {
    const needle = this.search().trim().toLowerCase();
    const priceCap = this.maxPrice().trim() === '' ? Number.POSITIVE_INFINITY : Number(this.maxPrice());
    const marque = this.marque();
    const carburant = this.carburant();
    const etat = this.etat();
    const categorie = this.categorie();

    const result = this.voitures().filter((voiture) => {
      const matchesText =
        !needle ||
        `${voiture.marque} ${voiture.modele} ${voiture.carburant} ${voiture.categorie ?? ''}`
          .toLowerCase()
          .includes(needle);
      const matchesPrice = !Number.isFinite(priceCap) || voiture.prix <= priceCap;
      const matchesMarque = !marque || voiture.marque === marque;
      const matchesCarburant = !carburant || voiture.carburant === carburant;
      const matchesEtat = !etat || voiture.etat === etat;
      const matchesCategorie = !categorie || voiture.categorie === categorie;
      return matchesText && matchesPrice && matchesMarque && matchesCarburant && matchesEtat && matchesCategorie;
    });

    return result.sort((a, b) => {
      switch (this.sort()) {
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

  readonly hasFilters = computed(() =>
    Boolean(this.search() || this.maxPrice() || this.marque() || this.carburant() || this.etat() || this.categorie()),
  );

  /** Petites étiquettes des filtres actifs (cliquables pour les retirer) */
  readonly activeChips = computed<ActiveChip[]>(() => {
    const chips: ActiveChip[] = [];
    if (this.search()) chips.push({ key: 'q', label: `Recherche : ${this.search()}`, clear: () => this.search.set('') });
    if (this.maxPrice()) {
      chips.push({
        key: 'prixMax',
        label: `Jusqu’à ${Number(this.maxPrice()).toLocaleString('fr-FR')} DT`,
        clear: () => this.maxPrice.set(''),
      });
    }
    if (this.marque()) chips.push({ key: 'marque', label: this.marque(), clear: () => this.marque.set('') });
    if (this.carburant()) chips.push({ key: 'carburant', label: this.carburant(), clear: () => this.carburant.set('') });
    if (this.etat()) {
      chips.push({
        key: 'etat',
        label: this.etat() === 'Neuve' ? 'Neuves' : 'Occasions',
        clear: () => this.etat.set(''),
      });
    }
    if (this.categorie()) chips.push({ key: 'categorie', label: this.categorie(), clear: () => this.categorie.set('') });
    return chips;
  });

  /* ---------- Actions ---------- */

  setMaxPrice(value: number | string | null): void {
    this.maxPrice.set(value === null || value === '' ? '' : String(Math.max(0, Number(value))));
    this.page.set(1);
  }

  toggleEtat(value: 'Neuve' | 'Occasion'): void {
    this.etat.set(this.etat() === value ? '' : value);
    this.page.set(1);
  }

  clearChip(chip: ActiveChip): void {
    chip.clear();
    this.page.set(1);
  }

  onSubmit(): void {
    this.page.set(1);
    this.results()?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  reset(): void {
    this.search.set('');
    this.maxPrice.set('');
    this.marque.set('');
    this.carburant.set('');
    this.etat.set('');
    this.categorie.set('');
    this.sort.set('recent');
    this.page.set(1);
    this.router.navigate(['/voitures']);
  }
}
