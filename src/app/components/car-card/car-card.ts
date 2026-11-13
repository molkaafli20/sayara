import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Voiture } from '../../models/models';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';

/** Carte d'une voiture (catalogue, accueil, suggestions). */
@Component({
  selector: 'app-car-card',
  imports: [RouterLink, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './car-card.html',
})
export class CarCard {
  private readonly store = inject(StoreService);

  readonly voiture = input.required<Voiture>();
  readonly compared = computed(() => this.store.compareIds().includes(this.voiture().id));

  toggleCompare(): void {
    const voiture = this.voiture();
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
}
