import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

/** Page affichée pour une adresse inconnue. */
@Component({
  selector: 'app-not-found',
  imports: [RouterLink, LucideDynamicIcon],
  template: `
    <section class="not-found">
      <span class="not-found-code">Erreur 404</span>
      <h1>Cette page n’existe pas.</h1>
      <p>
        Le lien que vous avez suivi est peut-être obsolète. Revenez à l’accueil ou découvrez
        notre collection automobile.
      </p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center">
        <a class="btn" routerLink="/home">
          <svg lucideIcon="home" [size]="14" [strokeWidth]="1.6"></svg>
          Retour à l’accueil
        </a>
        <a class="btn btn-outline" routerLink="/voitures">
          <svg lucideIcon="arrow-left" [size]="14" [strokeWidth]="1.6"></svg>
          Voir la collection
        </a>
      </div>
    </section>
  `,
})
export class NotFound {}
