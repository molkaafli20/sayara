import { HttpClient } from '@angular/common/http';
import { computed, inject, Service, signal } from '@angular/core';
import { map, Observable, switchMap, tap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Admin } from '../models/models';

/** URL de la collection « admins » du serveur JSON (db.json) */
const URL = `${environment.apiUrl}/admins`;
/** Clé utilisée pour garder la session après actualisation de la page */
const SESSION_KEY = 'sayara.session';

/** Administrateur connecté (le mot de passe n'est jamais gardé dans la session) */
interface Session {
  id: string;
  email: string;
}

/** Service d'authentification de l'administrateur. */
@Service()
export class AuthService {
  private readonly _http = inject(HttpClient);
  private readonly _session = signal<Session | null>(this.readSession());

  /** Email de l'administrateur connecté (ou null) */
  email = computed(() => this._session()?.email ?? null);
  /** Vrai si un administrateur est connecté */
  isAdmin = computed(() => this._session() !== null);

  /** GET /admins puis comparaison de l'email et du mot de passe */
  login(email: string, motDePasse: string): Observable<boolean> {
    return this._http.get<Admin[]>(URL).pipe(
      map((admins) =>
        admins.find(
          (admin) =>
            admin.email.toLowerCase() === email.trim().toLowerCase() && admin.motDePasse === motDePasse,
        ),
      ),
      tap((admin) => {
        if (admin) this.saveSession({ id: admin.id ?? '', email: admin.email });
      }),
      map((admin) => admin !== undefined),
    );
  }

  logout(): void {
    this.saveSession(null);
  }

  /**
   * GET /admins/:id pour vérifier le mot de passe actuel,
   * puis PUT /admins/:id avec le nouveau mot de passe.
   */
  changePassword(current: string, next: string): Observable<Admin> {
    const session = this._session();
    if (!session) return throwError(() => new Error('Votre session a expiré. Veuillez vous reconnecter.'));
    return this._http.get<Admin>(`${URL}/${session.id}`).pipe(
      switchMap((admin) => {
        if (admin.motDePasse !== current) {
          return throwError(() => new Error('Le mot de passe actuel est incorrect.'));
        }
        if (current === next) {
          return throwError(() => new Error("Le nouveau mot de passe doit être différent de l'ancien."));
        }
        return this._http.put<Admin>(`${URL}/${session.id}`, { ...admin, motDePasse: next });
      }),
    );
  }

  private readSession(): Session | null {
    try {
      if (typeof localStorage === 'undefined') return null;
      const stored = localStorage.getItem(SESSION_KEY);
      return stored ? (JSON.parse(stored) as Session) : null;
    } catch {
      return null;
    }
  }

  private saveSession(session: Session | null): void {
    this._session.set(session);
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      // Stockage indisponible : la session reste valable jusqu'au rechargement.
    }
  }
}
