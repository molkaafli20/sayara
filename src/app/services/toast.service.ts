import { Service, signal } from '@angular/core';
import { ToastMessage } from '../models/models';

/**
 * Service des notifications (« toasts ») affichées en bas à droite.
 * Les 3 dernières notifications sont gardées et disparaissent après 4,8 s.
 */
@Service()
export class ToastService {
  private readonly _toasts = signal<ToastMessage[]>([]);
  toasts = this._toasts.asReadonly();

  notify(title: string, description?: string, type: ToastMessage['type'] = 'success'): void {
    const id = `T-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    this._toasts.update((toasts) => [...toasts, { id, title, description, type }].slice(-3));
    setTimeout(() => this.dismiss(id), 4800);
  }

  dismiss(id: string): void {
    this._toasts.update((toasts) => toasts.filter((toast) => toast.id !== id));
  }

  /** Message affiché quand le serveur JSON ne répond pas */
  serverError(): void {
    this.notify(
      'Serveur indisponible',
      'Vérifiez que le serveur JSON est lancé (npm run server).',
      'error',
    );
  }
}
