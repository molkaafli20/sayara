import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Voiture } from '../models/models';

/** URL de la collection « voitures » du serveur JSON (db.json) */
const URL = `${environment.apiUrl}/voitures`;

/**
 * Service des voitures : accès au serveur JSON avec HttpClient.
 * La liste est gardée dans un signal privé et exposée en lecture seule.
 */
@Service()
export class VoitureService {
  private readonly _http = inject(HttpClient);
  private readonly _voitures = signal<Voiture[]>([]);
  voitures = this._voitures.asReadonly();

  /** GET /voitures : récupère toutes les voitures */
  getVoitures(): Observable<Voiture[]> {
    return this._http.get<Voiture[]>(URL).pipe(tap((allVoitures) => this._voitures.set(allVoitures)));
  }

  /** GET /voitures/:id : récupère une voiture à partir de son identifiant */
  getVoitureById(id: string): Observable<Voiture> {
    return this._http.get<Voiture>(`${URL}/${id}`);
  }

  /** POST /voitures : ajoute une voiture (l'identifiant unique est généré par le serveur JSON) */
  addVoiture(voiture: Omit<Voiture, 'id'>): Observable<Voiture> {
    return this._http
      .post<Voiture>(URL, voiture)
      .pipe(tap((voitureAdded) => this._voitures.update((voitures) => [...voitures, voitureAdded])));
  }

  /** PUT /voitures/:id : remplace une voiture par sa nouvelle version */
  updateVoiture(newVoiture: Voiture): Observable<Voiture> {
    return this._http.put<Voiture>(`${URL}/${newVoiture.id}`, newVoiture).pipe(
      tap((updatedVoiture) =>
        this._voitures.update((voitures) =>
          voitures.map((v) => (v.id === newVoiture.id ? updatedVoiture : v)),
        ),
      ),
    );
  }

  /** DELETE /voitures/:id : supprime une voiture */
  deleteVoiture(id: string): Observable<void> {
    return this._http
      .delete<void>(`${URL}/${id}`)
      .pipe(tap(() => this._voitures.update((voitures) => voitures.filter((v) => v.id !== id))));
  }

  /** Recherche locale dans la liste déjà chargée (utile pour afficher le nom d'une voiture) */
  findVoiture(id: string): Voiture | undefined {
    return this._voitures().find((v) => v.id === id);
  }
}
