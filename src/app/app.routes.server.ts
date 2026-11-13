import { RenderMode, ServerRoute } from '@angular/ssr';

/**
 * Le site utilise le localStorage du navigateur (catalogue, demandes, session admin),
 * donc toutes les pages sont rendues côté navigateur.
 */
export const serverRoutes: ServerRoute[] = [
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
