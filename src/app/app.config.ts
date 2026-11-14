import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideClientHydration } from '@angular/platform-browser';
import { provideLucideIcons } from '@lucide/angular';
import { routes } from './app.routes';
import { APP_ICONS } from './icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Remonte en haut de la page à chaque changement de route ; transitions de pages fluides (View Transitions API)
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' }), withViewTransitions()),
    provideClientHydration(),
    // Enregistre les icônes Lucide utilisées dans les templates
    provideLucideIcons(...APP_ICONS),
  ],
};
