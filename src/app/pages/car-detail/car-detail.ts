import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { map } from 'rxjs';
import { CarCard } from '../../components/car-card/car-card';
import { HERO_IMAGE } from '../../data/seed';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';

/** Fiche détaillée d'une voiture : /voitures/:id */
@Component({
  selector: 'app-car-detail',
  imports: [RouterLink, LucideDynamicIcon, CarCard, ...FORMAT_PIPES],
  templateUrl: './car-detail.html',
})
export class CarDetail {
  private readonly store = inject(StoreService);

  /** Identifiant lu dans l'URL */
  readonly id = toSignal(inject(ActivatedRoute).paramMap.pipe(map((params) => params.get('id') ?? '')), {
    initialValue: '',
  });

  readonly voiture = computed(() => this.store.getVoiture(this.id()));
  readonly photoIndex = signal(0);

  constructor() {
    // Revient à la 1ère photo quand on change de voiture
    effect(() => {
      this.id();
      this.photoIndex.set(0);
    });
  }

  readonly photos = computed(() => {
    const voiture = this.voiture();
    if (!voiture) return [];
    return voiture.photos && voiture.photos.length > 0 ? voiture.photos : [voiture.photo];
  });

  readonly currentPhoto = computed(() => this.photos()[this.photoIndex()] ?? this.voiture()?.photo ?? '');
  readonly compared = computed(() => this.store.compareIds().includes(this.id()));
  readonly optionsIncluded = computed(() => this.voiture()?.options.filter((option) => option.inclus) ?? []);
  readonly optionsExtra = computed(() => this.voiture()?.options.filter((option) => !option.inclus) ?? []);
  readonly extraValue = computed(() => this.optionsExtra().reduce((sum, option) => sum + option.prix, 0));

  /** 3 voitures similaires (même catégorie ou même marque en priorité) */
  readonly related = computed(() => {
    const voiture = this.voiture();
    if (!voiture) return [];
    const voitures = this.store.voitures();
    const similar = voitures.filter(
      (item) => item.id !== voiture.id && (item.categorie === voiture.categorie || item.marque === voiture.marque),
    );
    const extras = voitures.filter((item) => item.id !== voiture.id && !similar.includes(item));
    return [...similar, ...extras].slice(0, 3);
  });

  onPhotoError(event: Event): void {
    (event.target as HTMLImageElement).src = HERO_IMAGE;
  }

  toggleCompare(): void {
    const voiture = this.voiture();
    if (!voiture) return;
    const result = this.store.toggleCompare(voiture.id);
    if (result === 'added') {
      this.store.notify('Ajoutée au comparateur', `${voiture.marque} ${voiture.modele} est prête à être comparée.`);
    } else if (result === 'removed') {
      this.store.notify('Retirée du comparateur', `${voiture.marque} ${voiture.modele} a été retirée.`, 'info');
    } else {
      this.store.notify(
        'Comparateur complet',
        'Trois véhicules maximum. Retirez-en un depuis le comparateur pour continuer.',
        'error',
      );
    }
  }
}
