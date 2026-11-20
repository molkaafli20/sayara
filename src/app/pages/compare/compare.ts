import { Component, computed, inject, linkedSignal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Voiture } from '../../models/models';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { CompareService } from '../../services/compare.service';
import { ToastService } from '../../services/toast.service';
import { VoitureService } from '../../services/voiture.service';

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
  imports: [RouterLink, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './compare.html',
})
export class Compare {
  private readonly voitureService = inject(VoitureService);
  private readonly compareService = inject(CompareService);
  private readonly toast = inject(ToastService);

  readonly rows = ROWS;
  readonly slotIndexes = [0, 1, 2];
  readonly voitures = this.voitureService.voitures;

  /**
   * Les 3 emplacements du comparateur (id de voiture ou '' si vide).
   * linkedSignal : la sélection est recalculée quand le catalogue arrive du serveur,
   * et reste modifiable avec set / update.
   */
  readonly slots = linkedSignal<string[]>(() => {
    // Sélection restaurée depuis le comparateur global ; sinon, trois suggestions du catalogue.
    const voitures = this.voitures();
    const stored = untracked(() => this.compareService.ids()).filter((id) =>
      voitures.some((voiture) => voiture.id === id),
    );
    const fallback = voitures.slice(0, 3).map((voiture) => voiture.id);
    return [...(stored.length >= 2 ? stored : fallback), '', '', ''].slice(0, 3);
  });

  readonly selected = computed(() =>
    this.slots()
      .filter(Boolean)
      .map((id) => this.voitureService.findVoiture(id))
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
    if (!id && previous) this.compareService.remove(previous);
  }

  removeCar(id: string): void {
    this.updateSlot(this.slots().indexOf(id), '');
  }

  resetSlots(): void {
    this.compareService.clear();
    this.slots.set(this.voitures().slice(0, 3).map((voiture) => voiture.id));
    this.toast.notify('Comparateur réinitialisé', 'Les trois premiers véhicules du catalogue sont affichés.', 'info');
  }
}
