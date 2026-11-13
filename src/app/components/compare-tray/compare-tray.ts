import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { StoreService } from '../../services/store.service';
import { currentPath } from '../../utils/current-path';

/** Barre flottante listant les voitures ajoutées au comparateur. */
@Component({
  selector: 'app-compare-tray',
  imports: [RouterLink, LucideDynamicIcon],
  template: `
    @if (visible()) {
      <aside class="compare-tray" aria-label="Véhicules sélectionnés pour comparaison">
        <span class="compare-tray-label">Comparateur · {{ selected().length }}/3</span>
        <div class="compare-tray-items">
          @for (voiture of selected(); track voiture.id) {
            <div class="compare-tray-item">
              <img [src]="voiture.photo" alt="" />
              <span>{{ voiture.modele }}</span>
              <button
                type="button"
                class="compare-tray-remove"
                (click)="store.removeCompare(voiture.id)"
                [attr.aria-label]="'Retirer ' + voiture.modele + ' du comparateur'"
              >
                <svg lucideIcon="x" [size]="11"></svg>
              </button>
            </div>
          }
          @if (selected().length === 1) {
            <span class="compare-placeholder">Ajoutez une 2ᵉ voiture pour comparer.</span>
          }
        </div>
        <button type="button" class="text-button" (click)="store.clearCompare()">Effacer</button>
        <a class="btn btn-sm" routerLink="/comparateur">
          Comparer <svg lucideIcon="arrow-right" [size]="13"></svg>
        </a>
      </aside>
    }
  `,
})
export class CompareTray {
  protected readonly store = inject(StoreService);
  private readonly path = currentPath();

  readonly selected = computed(() => {
    const ids = this.store.compareIds();
    return this.store.voitures().filter((voiture) => ids.includes(voiture.id));
  });

  readonly visible = computed(
    () => this.store.compareIds().length > 0 && this.path() !== '/comparateur',
  );
}
