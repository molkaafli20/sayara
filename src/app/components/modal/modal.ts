import { Component, DOCUMENT, OnDestroy, OnInit, inject, input, output } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';

/**
 * Fenêtre modale réutilisable.
 * Contenu : <app-modal> ...corps... <div modal-footer>...boutons...</div></app-modal>
 */
@Component({
  selector: 'app-modal',
  imports: [LucideDynamicIcon],
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="modal-backdrop" role="presentation" (mousedown)="onBackdrop($event)">
      <div
        class="modal"
        [class.modal-sm]="size() === 'sm'"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="labelledBy()"
      >
        <div class="modal-head">
          <div>
            <h2 [id]="labelledBy()">{{ title() }}</h2>
            @if (subtitle()) {
              <p>{{ subtitle() }}</p>
            }
          </div>
          <button type="button" class="modal-close" (click)="closed.emit()" aria-label="Fermer la fenêtre">
            <svg lucideIcon="x" [size]="14"></svg>
          </button>
        </div>
        <div class="modal-body"><ng-content /></div>
        <div class="modal-foot"><ng-content select="[modal-footer]" /></div>
      </div>
    </div>
  `,
})
export class Modal implements OnInit, OnDestroy {
  private readonly document = inject(DOCUMENT);
  private previousOverflow = '';

  readonly title = input.required<string>();
  readonly subtitle = input<string>();
  readonly size = input<'md' | 'sm'>('md');
  readonly labelledBy = input('modal-title');
  readonly closed = output<void>();

  ngOnInit(): void {
    this.previousOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  ngOnDestroy(): void {
    this.document.body.style.overflow = this.previousOverflow;
  }

  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}
