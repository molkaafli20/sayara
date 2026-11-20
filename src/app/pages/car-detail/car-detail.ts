import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { CarCard } from '../../components/car-card/car-card';
import { HERO_IMAGE } from '../../data/seed';
import { Voiture } from '../../models/models';
import { FORMAT_PIPES } from '../../pipes/format.pipes';
import { CompareService } from '../../services/compare.service';
import { VoitureService } from '../../services/voiture.service';

/** Fiche détaillée d'une voiture : /voitures/:id */
@Component({
  selector: 'app-car-detail',
  imports: [RouterLink, LucideDynamicIcon, CarCard, ...FORMAT_PIPES],
  templateUrl: './car-detail.html',
})
export class CarDetail implements OnInit {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly voitureService = inject(VoitureService);
  private readonly compareService = inject(CompareService);
  private readonly destroyRef = inject(DestroyRef);

  /** Voiture affichée (récupérée sur le serveur à partir de l'id de l'URL) */
  readonly voiture = signal<Voiture | undefined>(undefined);
  /** Vrai quand la réponse du serveur est arrivée (pour ne pas afficher « 404 » trop tôt) */
  readonly loaded = signal(false);
  readonly photoIndex = signal(0);

  ngOnInit(): void {
    // On s'abonne aux paramètres pour recharger la fiche quand on clique sur une voiture similaire
    const subscription = this.activatedRoute.paramMap.subscribe((params) => {
      const id = params.get('id');
      this.loaded.set(false);
      this.photoIndex.set(0);
      if (!id) {
        this.loaded.set(true);
        return;
      }
      this.voitureService.getVoitureById(id).subscribe({
        next: (voiture) => {
          this.voiture.set(voiture);
          this.loaded.set(true);
        },
        error: () => {
          this.voiture.set(undefined);
          this.loaded.set(true);
        },
      });
    });
    this.destroyRef.onDestroy(() => subscription.unsubscribe());
  }

  readonly photos = computed(() => {
    const voiture = this.voiture();
    if (!voiture) return [];
    return voiture.photos && voiture.photos.length > 0 ? voiture.photos : [voiture.photo];
  });

  readonly currentPhoto = computed(() => this.photos()[this.photoIndex()] ?? this.voiture()?.photo ?? '');
  readonly compared = computed(() => {
    const voiture = this.voiture();
    return !!voiture && this.compareService.ids().includes(voiture.id);
  });
  readonly optionsIncluded = computed(() => this.voiture()?.options.filter((option) => option.inclus) ?? []);
  readonly optionsExtra = computed(() => this.voiture()?.options.filter((option) => !option.inclus) ?? []);
  readonly extraValue = computed(() => this.optionsExtra().reduce((sum, option) => sum + option.prix, 0));

  /** 3 voitures similaires (même catégorie ou même marque en priorité) */
  readonly related = computed(() => {
    const voiture = this.voiture();
    if (!voiture) return [];
    const voitures = this.voitureService.voitures();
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
    if (voiture) this.compareService.toggleVoiture(voiture);
  }
}
