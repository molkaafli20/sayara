import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { Voiture } from '../../models/models';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { CompareService } from '../../services/compare.service';

/** Carte d'une voiture (catalogue, accueil, suggestions). */
@Component({
  selector: 'app-car-card',
  imports: [RouterLink, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './car-card.html',
})
export class CarCard {
  private readonly compareService = inject(CompareService);

  /** Voiture reçue du composant parent (catalogue, accueil, suggestions) */
  readonly voiture = input.required<Voiture>();
  readonly compared = computed(() => this.compareService.ids().includes(this.voiture().id));

  toggleCompare(): void {
    this.compareService.toggleVoiture(this.voiture());
  }
}
