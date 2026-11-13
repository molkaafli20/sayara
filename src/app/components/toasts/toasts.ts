import { Component, inject } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { ToastService } from '../../services/toast.service';

/** Pile de notifications affichée en bas de l'écran. */
@Component({
  selector: 'app-toasts',
  imports: [LucideDynamicIcon],
  template: `
    @if (toastService.toasts().length > 0) {
      <div class="toast-stack" aria-live="polite" aria-atomic="false">
        @for (toast of toastService.toasts(); track toast.id) {
          <div class="toast" [class]="'toast-' + toast.type" role="status">
            <span class="toast-icon" aria-hidden="true">
              @switch (toast.type) {
                @case ('success') { <svg lucideIcon="check-circle-2" [size]="14" [strokeWidth]="1.8"></svg> }
                @case ('error') { <svg lucideIcon="alert-circle" [size]="14" [strokeWidth]="1.8"></svg> }
                @default { <svg lucideIcon="info" [size]="14" [strokeWidth]="1.8"></svg> }
              }
            </span>
            <div class="toast-copy">
              <strong>{{ toast.title }}</strong>
              @if (toast.description) {
                <p>{{ toast.description }}</p>
              }
            </div>
            <button
              type="button"
              class="toast-close"
              (click)="toastService.dismiss(toast.id)"
              aria-label="Fermer la notification"
            >
              <svg lucideIcon="x" [size]="13"></svg>
            </button>
          </div>
        }
      </div>
    }
  `,
})
export class Toasts {
  protected readonly toastService = inject(ToastService);
}
