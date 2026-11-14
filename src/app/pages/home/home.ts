import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { CarCard } from '../../components/car-card/car-card';
import { BRANDS, CATEGORIES, EDITORIAL_NEW, EDITORIAL_USED, HERO_IMAGE, SHOWROOM_IMAGE } from '../../data/seed';
import { RevealDirective } from '../../directives/reveal.directive';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';

type Filtre = 'Toutes' | 'Neuve' | 'Occasion';

const HERO_FALLBACK =
  'https://images.pexels.com/photos/94272/sports-car-pkw-auto-vehicle-94272.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200';

@Component({
  selector: 'app-home',
  imports: [RouterLink, LucideDynamicIcon, CarCard, RevealDirective, ...FORMAT_PIPES],
  templateUrl: './home.html',
})
export class Home {
  private readonly store = inject(StoreService);

  readonly heroImage = HERO_IMAGE;
  readonly editorialNew = EDITORIAL_NEW;
  readonly editorialUsed = EDITORIAL_USED;
  readonly showroomImage = SHOWROOM_IMAGE;
  readonly brands = BRANDS;
  readonly filters: Filtre[] = ['Toutes', 'Neuve', 'Occasion'];

  readonly filter = signal<Filtre>('Toutes');

  /** Sélection du moment (6 voitures max, filtrées par état) */
  readonly selection = computed(() => {
    const voitures = this.store.voitures();
    const filter = this.filter();
    const base = filter === 'Toutes' ? voitures : voitures.filter((v) => v.etat === filter);
    return base.slice(0, 6);
  });

  /** 4 dernières arrivées au showroom */
  readonly latest = computed(() =>
    [...this.store.voitures()]
      .sort((a, b) => new Date(b.dateArrivage).getTime() - new Date(a.dateArrivage).getTime())
      .slice(0, 4),
  );

  /** Catégories du catalogue, illustrées par une voiture réelle de la catégorie */
  readonly categoryTiles = computed(() => {
    const voitures = this.store.voitures();
    return CATEGORIES.map((name) => {
      const inCategory = voitures.filter((v) => v.categorie === name);
      return {
        name,
        count: inCategory.length,
        photo: inCategory[0]?.photo ?? voitures[0]?.photo ?? '',
      };
    });
  });

  /* ---------- Carrousel « dernières arrivées » ---------- */
  readonly featuredIndex = signal(0);

  readonly featured = computed(() => {
    const list = this.latest();
    return list.length ? list[Math.min(this.featuredIndex(), list.length - 1)] : null;
  });

  readonly featuredCompared = computed(() => {
    const car = this.featured();
    return !!car && this.store.compareIds().includes(car.id);
  });

  filterLabel(item: Filtre): string {
    return item === 'Neuve' ? 'Neuves' : item === 'Occasion' ? 'Occasions' : item;
  }

  stepFeatured(direction: 1 | -1): void {
    const size = this.latest().length;
    if (size === 0) return;
    this.featuredIndex.update((index) => (index + direction + size) % size);
  }

  selectFeatured(index: number): void {
    this.featuredIndex.set(index);
  }

  /** Même comportement que le bouton « comparer » des cartes voiture */
  toggleCompareFeatured(): void {
    const voiture = this.featured();
    if (!voiture) return;
    const countBefore = this.store.compareIds().length;
    const result = this.store.toggleCompare(voiture.id);
    if (result === 'added') {
      this.store.notify(
        'Ajoutée au comparateur',
        `${voiture.marque} ${voiture.modele} · ${countBefore + 1}/3 véhicule(s).`,
        'success',
      );
    } else if (result === 'removed') {
      this.store.notify('Retirée du comparateur', `${voiture.marque} ${voiture.modele} a été retirée.`, 'info');
    } else {
      this.store.notify(
        'Comparateur complet',
        'Vous pouvez comparer 3 véhicules maximum. Retirez-en un pour continuer.',
        'error',
      );
    }
  }

  onHeroError(event: Event): void {
    (event.target as HTMLImageElement).src = HERO_FALLBACK;
  }
}
