import { effect, inject, Service, signal } from '@angular/core';
import { Voiture } from '../models/models';
import { ToastService } from './toast.service';

const COMPARE_KEY = 'sayara.compare';

/** Sélection du comparateur (3 voitures maximum), gardée dans le navigateur. */
@Service()
export class CompareService {
  private readonly toast = inject(ToastService);
  private readonly _ids = signal<string[]>(this.read());
  ids = this._ids.asReadonly();

  constructor() {
    effect(() => {
      try {
        if (typeof localStorage !== 'undefined') localStorage.setItem(COMPARE_KEY, JSON.stringify(this._ids()));
      } catch {
        // Stockage indisponible
      }
    });
  }

  has(id: string): boolean {
    return this._ids().includes(id);
  }

  toggle(id: string): 'added' | 'removed' | 'full' {
    if (this._ids().includes(id)) {
      this._ids.update((ids) => ids.filter((carId) => carId !== id));
      return 'removed';
    }
    if (this._ids().length >= 3) return 'full';
    this._ids.update((ids) => [...ids, id]);
    return 'added';
  }

  /** Ajoute / retire une voiture et affiche le message correspondant */
  toggleVoiture(voiture: Voiture): void {
    const result = this.toggle(voiture.id);
    if (result === 'added') {
      this.toast.notify(
        'Ajoutée au comparateur',
        `${voiture.marque} ${voiture.modele} · ${this._ids().length}/3 véhicule(s).`,
      );
    } else if (result === 'removed') {
      this.toast.notify('Retirée du comparateur', `${voiture.marque} ${voiture.modele} a été retirée.`, 'info');
    } else {
      this.toast.notify(
        'Comparateur complet',
        'Vous pouvez comparer 3 véhicules maximum. Retirez-en un pour continuer.',
        'error',
      );
    }
  }

  remove(id: string): void {
    this._ids.update((ids) => ids.filter((carId) => carId !== id));
  }

  clear(): void {
    this._ids.set([]);
  }

  private read(): string[] {
    try {
      if (typeof localStorage === 'undefined') return [];
      const stored = localStorage.getItem(COMPARE_KEY);
      return stored ? (JSON.parse(stored) as string[]) : [];
    } catch {
      return [];
    }
  }
}
