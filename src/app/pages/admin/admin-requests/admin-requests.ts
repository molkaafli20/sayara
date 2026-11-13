import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideDynamicIcon } from '@lucide/angular';
import { Modal } from '../../../components/modal/modal';
import { HERO_IMAGE } from '../../../data/seed';
import { DemandeEssai, StatutDemande } from '../../../models/models';
import { FORMAT_PIPES } from '../../../pipes/format.pipes';
import { StoreService } from '../../../services/store.service';

const STATUTS: StatutDemande[] = ['en attente', 'confirmée', 'refusée'];

/** Suivi des demandes d'essai : /admin/demandes */
@Component({
  selector: 'app-admin-requests',
  imports: [FormsModule, LucideDynamicIcon, Modal, ...FORMAT_PIPES],
  templateUrl: './admin-requests.html',
})
export class AdminRequests {
  private readonly store = inject(StoreService);
  private readonly document = inject(DOCUMENT);

  readonly statuts = STATUTS;
  readonly heroImage = HERO_IMAGE;
  readonly voitures = this.store.voitures;
  readonly demandes = this.store.demandes;

  readonly search = signal('');
  readonly filterStatut = signal('');
  readonly filterVoiture = signal('');
  readonly toDelete = signal<DemandeEssai | null>(null);

  /** Demandes filtrées, les plus récentes en premier (avec la voiture associée) */
  readonly filtered = computed(() => {
    const needle = this.search().trim().toLowerCase();
    const statut = this.filterStatut();
    const voitureId = this.filterVoiture();
    return [...this.demandes()]
      .map((demande) => ({ demande, car: this.store.getVoiture(demande.voitureId) }))
      .filter(({ demande, car }) => {
        const haystack =
          `${demande.nom} ${demande.telephone} ${demande.email ?? ''} ${demande.id} ${car?.marque ?? ''} ${car?.modele ?? ''}`.toLowerCase();
        const matchesSearch = !needle || haystack.includes(needle);
        const matchesStatut = !statut || demande.statut === statut;
        const matchesVoiture = !voitureId || demande.voitureId === voitureId;
        return matchesSearch && matchesStatut && matchesVoiture;
      })
      .sort(
        (a, b) =>
          new Date(b.demande.createdAt ?? b.demande.dateSouhaitee).getTime() -
          new Date(a.demande.createdAt ?? a.demande.dateSouhaitee).getTime(),
      );
  });

  readonly counts = computed(() => {
    const demandes = this.demandes();
    return {
      total: demandes.length,
      pending: demandes.filter((d) => d.statut === 'en attente').length,
      confirmed: demandes.filter((d) => d.statut === 'confirmée').length,
      refused: demandes.filter((d) => d.statut === 'refusée').length,
    };
  });

  /** Modèle de la voiture de la demande à supprimer (pour la fenêtre de confirmation) */
  readonly toDeleteModel = computed(() => {
    const demande = this.toDelete();
    if (!demande) return '';
    return this.store.getVoiture(demande.voitureId)?.modele ?? demande.voitureId;
  });

  statusClass(statut: string): string {
    return statut.replace(/\s+/g, '-');
  }

  phoneHref(telephone: string): string {
    return `tel:${telephone.replace(/\s/g, '')}`;
  }

  changeStatus(demande: DemandeEssai, statut: StatutDemande): void {
    this.store.updateDemandeStatut(demande.id, statut);
  }

  onImageError(event: Event): void {
    (event.target as HTMLImageElement).src = HERO_IMAGE;
  }

  /** Télécharge les demandes affichées au format CSV (compatible Excel) */
  exportCsv(): void {
    const header = ['ID', 'Voiture', 'Nom', 'Téléphone', 'Email', 'Date souhaitée', 'Statut', 'Message'];
    const rows = this.filtered().map(({ demande, car }) => [
      demande.id,
      car ? `${car.marque} ${car.modele}` : demande.voitureId,
      demande.nom,
      demande.telephone,
      demande.email ?? '',
      demande.dateSouhaitee,
      demande.statut,
      demande.message ?? '',
    ]);
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'sayara-demandes-essai.csv';
    this.document.body.appendChild(link);
    link.click();
    this.document.body.removeChild(link);
    URL.revokeObjectURL(url);
    this.store.notify('Export généré', `${rows.length} demande(s) exportée(s) au format CSV.`);
  }

  confirmDelete(): void {
    const demande = this.toDelete();
    if (!demande) return;
    this.store.deleteDemande(demande.id);
    this.toDelete.set(null);
  }
}
