import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toasts } from './components/toasts/toasts';

/** Composant racine : affiche la page courante + les notifications. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toasts],
  template: `
    <router-outlet />
    <app-toasts />
  `,
})
export class App {}
