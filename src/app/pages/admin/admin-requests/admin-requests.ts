import { Component, DOCUMENT, computed, inject, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { LucideDynamicIcon } from '@lucide/angular';
import { Modal } from '../../../components/modal/modal';
import { HERO_IMAGE } from '../../../data/seed';
import { DemandeEssai, StatutDemande } from '../../../models/models';
import { FORMAT_PIPES } from '../../../pipes/format.pipes';
import { DemandeService } from '../../../services/demande.service';
import { ToastService } from '../../../services/toast.service';
import { VoitureService } from '../../../services/voiture.service';

const STATUTS: StatutDemande[] = ['en attente', 'confirmée', 'refusée'];

/** Suivi des demandes d'essai : /admin/demandes */
@Component({
  selector: 'app-admin-requests',
  imports: [FormField, LucideDynamicIcon, Modal, ...FORMAT_PIPES],
  templateUrl: './admin-requests.html',
})
export class AdminRequests {
  private readonly voitureService = inject(VoitureService);
  private readonly demandeService = inject(DemandeService);
  private readonly toast = inject(ToastService);
  private readonly document = inject(DOCUMENT);

  readonly statuts = STATUTS;
  readonly heroImage = HERO_IMAGE;
  readonly voitures = this.voitureService.voitures;
  readonly demandes = this.demandeService.demandes;

  /* ---------- Filtres du tableau (Signal Forms) ---------- */
  readonly filtresModel = signal({ search: '', statut: '', voitureId: '' });
  readonly filtresForm = form(this.filtresModel);
  readonly toDelete = signal<DemandeEssai | null>(null);

  /** Demandes filtrées, les plus récentes en premier (avec la voiture associée) */
  readonly filtered = computed(() => {
    const { search, statut, voitureId } = this.filtresModel();
    const needle = search.trim().toLowerCase();
    return [...this.demandes()]
      .map((demande) => ({ demande, car: this.voitureService.findVoiture(demande.voitureId) }))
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
    return this.voitureService.findVoiture(demande.voitureId)?.modele ?? demande.voitureId;
  });

  statusClass(statut: string): string {
    return statut.replace(/\s+/g, '-');
  }

  phoneHref(telephone: string): string {
    return `tel:${telephone.replace(/\s/g, '')}`;
  }

  changeStatus(demande: DemandeEssai, statut: StatutDemande): void {
    this.demandeService.updateStatut(demande, statut).subscribe({
      next: () => this.toast.notify('Statut actualisé', `La demande ${demande.id} est maintenant « ${statut} ».`),
      error: () => this.toast.serverError(),
    });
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
    this.toast.notify('Export généré', `${rows.length} demande(s) exportée(s) au format CSV.`);
  }

  confirmDelete(): void {
    const demande = this.toDelete();
    if (!demande) return;
    this.demandeService.deleteDemande(demande.id).subscribe({
      next: () => this.toast.notify('Demande supprimée', `La demande ${demande.id} a été retirée.`, 'info'),
      error: () => this.toast.serverError(),
    });
    this.toDelete.set(null);
  }
}
