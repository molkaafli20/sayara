import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';

/** Logo SAYARA.TN cliquable (retour à l'accueil ou au tableau de bord). */
@Component({
  selector: 'app-logo',
  imports: [RouterLink, LucideDynamicIcon],
  template: `
    <a
      class="brand"
      [routerLink]="to()"
      [attr.aria-label]="label()"
      (click)="clicked.emit()"
    >
      <span class="brand-mark" aria-hidden="true">
        <svg lucideIcon="car-front" [size]="16" [strokeWidth]="1.4"></svg>
      </span>
      <span class="brand-copy">
        <span class="brand-word">SAYARA<span>.</span>TN</span>
        @if (!compact()) {
          <span class="brand-tagline">Automobiles d'exception · Tunis</span>
        }
      </span>
    </a>
  `,
})
export class Logo {
  readonly compact = input(false);
  readonly to = input('/home');
  readonly clicked = output<void>();

  readonly label = computed(() =>
    this.to() === '/home' ? "SAYARA.TN — retour à l'accueil" : 'SAYARA.TN — tableau de bord',
  );
}
