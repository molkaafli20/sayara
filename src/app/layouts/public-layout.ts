import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CompareTray } from '../components/compare-tray/compare-tray';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';
import { ToastService } from '../services/toast.service';
import { VoitureService } from '../services/voiture.service';

/** Mise en page du site public : en-tête, page courante, pied de page. */
@Component({
  selector: 'app-public-layout',
  imports: [RouterOutlet, Header, Footer, CompareTray],
  template: `
    <app-header />
    <main id="contenu"><router-outlet /></main>
    <app-footer />
    <app-compare-tray />
  `,
})
export class PublicLayout implements OnInit {
  private readonly voitureService = inject(VoitureService);
  private readonly toast = inject(ToastService);

  /** Chargement du catalogue depuis le serveur JSON (partagé par toutes les pages publiques) */
  ngOnInit(): void {
    this.voitureService.getVoitures().subscribe({ error: () => this.toast.serverError() });
  }
}
