import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Voiture } from '../../models/models';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';

/** Lignes du tableau de comparaison (le contenu de chaque ligne est dans le HTML) */
const ROWS = [
  { key: 'prix', label: 'Prix TTC' },
  { key: 'mensualite', label: 'Mensualité indicative' },
  { key: 'annee', label: 'Année' },
  { key: 'carburant', label: 'Carburant' },
  { key: 'etat', label: 'État' },
  { key: 'km', label: 'Kilométrage' },
  { key: 'transmission', label: 'Transmission' },
  { key: 'puissance', label: 'Puissance' },
  { key: 'categorie', label: 'Carrosserie' },
  { key: 'couleur', label: 'Teinte' },
  { key: 'dispo', label: 'Disponibilité' },
  { key: 'arrivage', label: 'Date d’arrivage' },
  { key: 'reference', label: 'Référence' },
  { key: 'inclus', label: 'Équipements inclus' },
  { key: 'extras', label: 'Options supplémentaires' },
  { key: 'description', label: 'Description' },
] as const;

/** Comparateur de 2 à 3 voitures */
@Component({
  selector: 'app-compare',
  imports: [RouterLink, FormsModule, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './compare.html',
})
export class Compare {
  private readonly store = inject(StoreService);

  readonly rows = ROWS;
  readonly slotIndexes = [0, 1, 2];
  readonly voitures = this.store.voitures;

  /** Les 3 emplacements du comparateur (id de voiture ou '' si vide) */
  readonly slots = signal<string[]>(this.initialSlots());

  private initialSlots(): string[] {
    // Sélection restaurée depuis le comparateur global ; sinon, trois suggestions du catalogue.
    const voitures = this.store.voitures();
    const stored = this.store.compareIds().filter((id) => voitures.some((voiture) => voiture.id === id));
    const fallback = voitures.slice(0, 3).map((voiture) => voiture.id);
    return [...(stored.length >= 2 ? stored : fallback), '', '', ''].slice(0, 3);
  }

  readonly selected = computed(() =>
    this.slots()
      .filter(Boolean)
      .map((id) => this.store.getVoiture(id))
      .filter((voiture): voiture is Voiture => Boolean(voiture)),
  );

  /** Colonnes vides à afficher pour garder 3 colonnes */
  readonly emptyColumns = computed(() => Array.from({ length: 3 - this.selected().length }, (_, i) => i));

  /** Id de la voiture la moins chère (si au moins 2 voitures) */
  readonly cheapest = computed(() => {
    const cars = this.selected();
    if (cars.length < 2) return null;
    return cars.reduce((best, car) => (car.prix < best.prix ? car : best), cars[0]).id;
  });

  /** Id de la voiture la plus récente (si au moins 2 voitures) */
  readonly recent = computed(() => {
    const cars = this.selected();
    if (cars.length < 2) return null;
    return cars.reduce((best, car) => (car.annee > best.annee ? car : best), cars[0]).id;
  });

  includedOptions(car: Voiture) {
    return car.options.filter((option) => option.inclus);
  }

  extraOptions(car: Voiture) {
    return car.options.filter((option) => !option.inclus);
  }

  /** Une voiture est désactivée dans une liste si elle est déjà choisie dans une autre */
  isTakenElsewhere(id: string, index: number): boolean {
    return this.slots().some((slot, slotIndex) => slot === id && slotIndex !== index);
  }

  updateSlot(index: number, id: string): void {
    const previous = this.slots()[index];
    this.slots.update((slots) => slots.map((value, slotIndex) => (slotIndex === index ? id : value)));
    if (!id && previous && this.store.compareIds().includes(previous)) {
      this.store.removeCompare(previous);
    }
  }

  removeCar(id: string): void {
    this.updateSlot(this.slots().indexOf(id), '');
  }

  resetSlots(): void {
    this.store.clearCompare();
    this.slots.set(this.store.voitures().slice(0, 3).map((voiture) => voiture.id));
    this.store.notify('Comparateur réinitialisé', 'Les trois premiers véhicules du catalogue sont affichés.', 'info');
  }
}
