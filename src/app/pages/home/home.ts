import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { CarCard } from '../../components/car-card/car-card';
import { BRANDS, EDITORIAL_NEW, EDITORIAL_USED, HERO_IMAGE } from '../../data/seed';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { StoreService } from '../../services/store.service';

type Filtre = 'Toutes' | 'Neuve' | 'Occasion';

const HERO_FALLBACK =
  'https://images.pexels.com/photos/94272/sports-car-pkw-auto-vehicle-94272.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200';

@Component({
  selector: 'app-home',
  imports: [RouterLink, LucideDynamicIcon, CarCard, ...FORMAT_PIPES],
  templateUrl: './home.html',
})
export class Home {
  private readonly store = inject(StoreService);

  readonly heroImage = HERO_IMAGE;
  readonly editorialNew = EDITORIAL_NEW;
  readonly editorialUsed = EDITORIAL_USED;
  readonly brands = BRANDS;
  readonly filters: Filtre[] = ['Toutes', 'Neuve', 'Occasion'];

  readonly filter = signal<Filtre>('Toutes');
  readonly tilt = signal({ x: 3, y: -5 });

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

  filterLabel(item: Filtre): string {
    return item === 'Neuve' ? 'Neuves' : item === 'Occasion' ? 'Occasions' : item;
  }

  /** Effet 3D : la photo s'incline selon la position de la souris */
  onTilt(event: MouseEvent): void {
    const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    this.tilt.set({ x: 3 - y * 7, y: -5 + x * 9 });
  }

  resetTilt(): void {
    this.tilt.set({ x: 3, y: -5 });
  }

  onHeroError(event: Event): void {
    (event.target as HTMLImageElement).src = HERO_FALLBACK;
  }
}
