import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { DemandeEssai, StatutDemande } from '../models/models';

/** URL de la collection « demandesEssai » du serveur JSON (db.json) */
const URL = `${environment.apiUrl}/demandesEssai`;

/** Service des demandes d'essai routier (front office : création ; back office : suivi). */
@Service()
export class DemandeService {
  private readonly _http = inject(HttpClient);
  private readonly _demandes = signal<DemandeEssai[]>([]);
  demandes = this._demandes.asReadonly();

  /** GET /demandesEssai */
  getDemandes(): Observable<DemandeEssai[]> {
    return this._http.get<DemandeEssai[]>(URL).pipe(tap((allDemandes) => this._demandes.set(allDemandes)));
  }

  /** POST /demandesEssai : nouvelle demande, toujours « en attente » au départ (id généré par le serveur) */
  addDemande(demande: Omit<DemandeEssai, 'id' | 'statut' | 'createdAt'>): Observable<DemandeEssai> {
    const newDemande: Omit<DemandeEssai, 'id'> = {
      ...demande,
      statut: 'en attente',
      createdAt: new Date().toISOString(),
    };
    return this._http
      .post<DemandeEssai>(URL, newDemande)
      .pipe(tap((demandeAdded) => this._demandes.update((demandes) => [...demandes, demandeAdded])));
  }

  /** PUT /demandesEssai/:id : change le statut d'une demande */
  updateStatut(demande: DemandeEssai, statut: StatutDemande): Observable<DemandeEssai> {
    const newDemande: DemandeEssai = { ...demande, statut };
    return this._http.put<DemandeEssai>(`${URL}/${demande.id}`, newDemande).pipe(
      tap((updatedDemande) =>
        this._demandes.update((demandes) =>
          demandes.map((d) => (d.id === demande.id ? updatedDemande : d)),
        ),
      ),
    );
  }

  /** DELETE /demandesEssai/:id */
  deleteDemande(id: string): Observable<void> {
    return this._http
      .delete<void>(`${URL}/${id}`)
      .pipe(tap(() => this._demandes.update((demandes) => demandes.filter((d) => d.id !== id))));
  }
}
