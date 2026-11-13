import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CompareTray } from '../components/compare-tray/compare-tray';
import { Footer } from '../components/footer/footer';
import { Header } from '../components/header/header';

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
export class PublicLayout {}
