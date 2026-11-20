import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { FORMAT_PIPES } from '../../../pipes/format.pipes';
import { AuthService } from '../../../services/auth.service';
import { DemandeService } from '../../../services/demande.service';
import { VoitureService } from '../../../services/voiture.service';
import { statutBadgeClass } from '../../../utils/format';

/** Tableau de bord : chiffres clés, graphiques et dernières demandes. */
@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, LucideDynamicIcon, ...FORMAT_PIPES],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  private readonly auth = inject(AuthService);
  private readonly voitureService = inject(VoitureService);
  private readonly demandeService = inject(DemandeService);
  readonly voitures = this.voitureService.voitures;
  readonly demandes = this.demandeService.demandes;
  readonly statutBadgeClass = statutBadgeClass;

  readonly today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  readonly userName = computed(() => this.auth.email()?.split('@')[0] ?? 'Admin');

  readonly available = computed(() => this.voitures().filter((v) => v.disponible).length);
  readonly pending = computed(() => this.demandes().filter((d) => d.statut === 'en attente').length);
  readonly confirmed = computed(() => this.demandes().filter((d) => d.statut === 'confirmée').length);
  readonly refused = computed(() => this.demandes().filter((d) => d.statut === 'refusée').length);
  readonly availabilityRate = computed(() =>
    this.voitures().length ? Math.round((this.available() / this.voitures().length) * 100) : 0,
  );

  /** Nombre de voitures par marque, trié du plus grand au plus petit */
  readonly brandCounts = computed(() => {
    const counts = new Map<string, number>();
    this.voitures().forEach((v) => counts.set(v.marque, (counts.get(v.marque) ?? 0) + 1));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([brand, count]) => ({ brand, count }));
  });

  readonly maxBrand = computed(() => Math.max(1, ...this.brandCounts().map((entry) => entry.count)));

  /** Les 4 voitures les plus demandées en essai */
  readonly mostRequested = computed(() => {
    const counts = new Map<string, number>();
    this.demandes().forEach((d) => counts.set(d.voitureId, (counts.get(d.voitureId) ?? 0) + 1));
    return Array.from(counts.entries())
      .map(([id, count]) => ({ count, voiture: this.voitureService.findVoiture(id) }))
      .filter((entry) => entry.voiture)
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  });

  /** Les 5 demandes les plus récentes */
  readonly recentDemandes = computed(() =>
    [...this.demandes()]
      .sort(
        (a, b) =>
          new Date(b.createdAt ?? b.dateSouhaitee).getTime() - new Date(a.createdAt ?? a.dateSouhaitee).getTime(),
      )
      .slice(0, 5)
      .map((demande) => ({ demande, car: this.voitureService.findVoiture(demande.voitureId) })),
  );

  /** Fond du graphique en anneau (conic-gradient) */
  readonly donutBackground = computed(() => {
    const total = Math.max(1, this.demandes().length);
    const confirmedPct = Math.round((this.confirmed() / total) * 100);
    const refusedPct = Math.round((this.refused() / total) * 100);
    const pendingPct = Math.max(0, 100 - confirmedPct - refusedPct);
    return (
      `conic-gradient(var(--green) 0% ${confirmedPct}%, ` +
      `var(--red) ${confirmedPct}% ${confirmedPct + refusedPct}%, ` +
      `var(--amber) ${confirmedPct + refusedPct}% ${confirmedPct + refusedPct + pendingPct}%)`
    );
  });
}
