import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { seedAdmins, seedDemandes, seedVoitures } from '../data/seed';
import { ActionResult, Admin, DemandeEssai, StatutDemande, Voiture } from '../models/models';
import { nextDemandeId, nextVoitureId } from '../utils/format';
import { ToastService } from './toast.service';

/* ---------- Persistance dans le navigateur (localStorage) ---------- */

function load<T>(key: string, initial: T): T {
  try {
    if (typeof localStorage === 'undefined') return initial;
    const stored = localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initial;
  } catch {
    return initial;
  }
}

function save(key: string, value: unknown): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Le stockage navigateur peut être indisponible (navigation privée, quota).
  }
}

const KEYS = {
  voitures: 'sayara.voitures.v1',
  demandes: 'sayara.demandes.v1',
  admins: 'sayara.admins.v1',
  session: 'sayara.session.v1',
  compare: 'sayara.compare.v1',
};

/**
 * Store central de l'application : voitures, demandes d'essai, comptes admin,
 * session et comparateur. Les données sont des signaux Angular et sont
 * sauvegardées automatiquement dans le localStorage à chaque modification.
 */
@Injectable({ providedIn: 'root' })
export class StoreService {
  private readonly toast = inject(ToastService);

  /* ---------- État ---------- */
  readonly voitures = signal<Voiture[]>(load(KEYS.voitures, seedVoitures));
  readonly demandes = signal<DemandeEssai[]>(load(KEYS.demandes, seedDemandes));
  readonly admins = signal<Admin[]>(load(KEYS.admins, seedAdmins));
  readonly sessionEmail = signal<string | null>(load<string | null>(KEYS.session, null));
  readonly compareIds = signal<string[]>(load<string[]>(KEYS.compare, []));

  /** Vrai si un administrateur valide est connecté */
  readonly isAdmin = computed(() => {
    const email = this.sessionEmail();
    return Boolean(
      email && this.admins().some((admin) => admin.email.toLowerCase() === email.toLowerCase()),
    );
  });

  constructor() {
    // Sauvegarde automatique à chaque changement
    effect(() => save(KEYS.voitures, this.voitures()));
    effect(() => save(KEYS.demandes, this.demandes()));
    effect(() => save(KEYS.admins, this.admins()));
    effect(() => save(KEYS.session, this.sessionEmail()));
    effect(() => save(KEYS.compare, this.compareIds()));
  }

  /** Raccourci vers le service de notifications */
  notify(title: string, description?: string, type: 'success' | 'error' | 'info' = 'success'): void {
    this.toast.notify(title, description, type);
  }

  getVoiture(id: string): Voiture | undefined {
    return this.voitures().find((voiture) => voiture.id === id);
  }

  /* ---------- Voitures (CRUD) ---------- */

  addVoiture(input: Omit<Voiture, 'id'>): Voiture {
    const voiture: Voiture = {
      ...input,
      id: nextVoitureId(this.voitures().map((item) => item.id)),
    };
    this.voitures.update((prev) => [voiture, ...prev]);
    this.notify('Véhicule ajouté', `${voiture.marque} ${voiture.modele} est désormais au catalogue.`);
    return voiture;
  }

  updateVoiture(id: string, changes: Partial<Omit<Voiture, 'id'>>): void {
    this.voitures.update((prev) =>
      prev.map((voiture) => (voiture.id === id ? { ...voiture, ...changes } : voiture)),
    );
    this.notify('Véhicule mis à jour', 'Les modifications ont bien été enregistrées.');
  }

  deleteVoiture(id: string): void {
    this.voitures.update((prev) => prev.filter((voiture) => voiture.id !== id));
    this.compareIds.update((prev) => prev.filter((carId) => carId !== id));
    this.notify('Véhicule supprimé', 'La fiche a été retirée du catalogue.', 'info');
  }

  /* ---------- Demandes d'essai ---------- */

  addDemande(input: Omit<DemandeEssai, 'id' | 'statut' | 'createdAt'>): DemandeEssai {
    const demande: DemandeEssai = {
      ...input,
      id: nextDemandeId(this.demandes().map((item) => item.id)),
      statut: 'en attente',
      createdAt: new Date().toISOString(),
    };
    this.demandes.update((prev) => [demande, ...prev]);
    return demande;
  }

  updateDemandeStatut(id: string, statut: StatutDemande): void {
    this.demandes.update((prev) =>
      prev.map((demande) => (demande.id === id ? { ...demande, statut } : demande)),
    );
    this.notify('Statut actualisé', `La demande ${id} est maintenant « ${statut} ».`);
  }

  deleteDemande(id: string): void {
    this.demandes.update((prev) => prev.filter((demande) => demande.id !== id));
    this.notify('Demande supprimée', `La demande ${id} a été retirée.`, 'info');
  }

  /* ---------- Comparateur (3 voitures max) ---------- */

  toggleCompare(id: string): 'added' | 'removed' | 'full' {
    const ids = this.compareIds();
    if (ids.includes(id)) {
      this.compareIds.set(ids.filter((carId) => carId !== id));
      return 'removed';
    }
    if (ids.length >= 3) return 'full';
    this.compareIds.set([...ids, id]);
    return 'added';
  }

  removeCompare(id: string): void {
    this.compareIds.update((prev) => prev.filter((carId) => carId !== id));
  }

  clearCompare(): void {
    this.compareIds.set([]);
  }

  /* ---------- Authentification administrateur ---------- */

  login(email: string, motDePasse: string): ActionResult {
    const admin = this.admins().find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!admin || admin.motDePasse !== motDePasse) {
      return { ok: false, message: 'Adresse email ou mot de passe incorrect. Veuillez réessayer.' };
    }
    this.sessionEmail.set(admin.email);
    this.notify('Connexion réussie', 'Bienvenue dans votre espace administrateur SAYARA.');
    return { ok: true, message: 'Connexion réussie' };
  }

  logout(): void {
    this.sessionEmail.set(null);
    this.notify('Déconnexion', 'Vous avez quitté votre espace administrateur.', 'info');
  }

  changePassword(current: string, next: string): ActionResult {
    const sessionEmail = this.sessionEmail();
    if (!sessionEmail) {
      return { ok: false, message: 'Votre session a expiré. Veuillez vous reconnecter.' };
    }
    const admin = this.admins().find(
      (item) => item.email.toLowerCase() === sessionEmail.toLowerCase(),
    );
    if (!admin) {
      return { ok: false, message: 'Compte administrateur introuvable.' };
    }
    if (admin.motDePasse !== current) {
      return { ok: false, message: 'Le mot de passe actuel est incorrect.' };
    }
    if (current === next) {
      return { ok: false, message: "Le nouveau mot de passe doit être différent de l'ancien." };
    }
    this.admins.update((prev) =>
      prev.map((item) =>
        item.email.toLowerCase() === admin.email.toLowerCase() ? { ...item, motDePasse: next } : item,
      ),
    );
    this.notify('Mot de passe modifié', 'Votre nouveau mot de passe est actif.');
    return { ok: true, message: 'Mot de passe modifié avec succès.' };
  }

  /** Restaure le catalogue et les demandes (le mot de passe admin est conservé). */
  resetDemo(): void {
    this.voitures.set(seedVoitures);
    this.demandes.set(seedDemandes);
    this.compareIds.set([]);
    this.notify(
      'Données de démonstration restaurées',
      'Le catalogue et les demandes ont été réinitialisés.',
      'info',
    );
  }
}
