import { inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';

/**
 * Renvoie un signal contenant le chemin courant, sans les paramètres de requête.
 * Exemple : "/voitures?etat=Neuve" → "/voitures".
 * À appeler dans le constructeur (ou l'initialisation d'un champ) d'un composant.
 */
export function currentPath(): Signal<string> {
  const router = inject(Router);
  const read = () => router.url.split('?')[0].split('#')[0] || '/';
  return toSignal(
    router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(read),
    ),
    { initialValue: read() },
  );
}
