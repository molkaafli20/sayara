import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Logo SAYARA.TN cliquable (retour à l'accueil ou au tableau de bord). */
@Component({
  selector: 'app-logo',
  imports: [RouterLink],
  template: `
    <a
      class="brand"
      [routerLink]="to()"
      [attr.aria-label]="label()"
      (click)="clicked.emit()"
    >
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 27c4-9 8-13 11-14.5 3-1.5 6-1.5 9 0 3 1.5 6 5.5 10 14.5" />
          <path d="M13 27c1.4-5 3-7.6 5-7.6s3.6 2.6 5 7.6" />
          <path d="M18 14.5v2.4M18 22v1.6" />
        </svg>
      </span>
      <span class="brand-copy">
        <span class="brand-word">SAYARA<span>.TN</span></span>
        @if (!compact()) {
          <span class="brand-tagline">Showroom automobile · Tunis</span>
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
