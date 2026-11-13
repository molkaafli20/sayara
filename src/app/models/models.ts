/** Option d'un véhicule (incluse ou en supplément) */
export interface OptionVoiture {
  nom: string;
  prix: number;
  inclus: boolean;
}

/** Interface produit exigée par la fiche projet SAYARA.TN */
export interface Voiture {
  id: string;
  marque: string;
  modele: string;
  photo: string;
  prix: number;
  annee: number;
  carburant: string;
  description: string;
  disponible: boolean;
  dateArrivage: string;
  options: OptionVoiture[];
  /* Champs complémentaires (facultatifs) pour la recherche et l'affichage détaillé */
  categorie?: string;
  etat?: 'Neuve' | 'Occasion';
  kilometrage?: number;
  transmission?: string;
  puissance?: number;
  couleur?: string;
  photos?: string[];
}

/** Interface compte administrateur exigée par la fiche projet */
export interface Admin {
  email: string;
  motDePasse: string;
}

export type StatutDemande = 'en attente' | 'confirmée' | 'refusée';

/** Interface demande d'essai exigée par la fiche projet */
export interface DemandeEssai {
  id: string;
  voitureId: string;
  nom: string;
  telephone: string;
  dateSouhaitee: string;
  statut: StatutDemande;
  /* Champs complémentaires facultatifs */
  email?: string;
  message?: string;
  createdAt?: string;
}

/** Notification affichée en bas de l'écran */
export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  type: 'success' | 'error' | 'info';
}

/** Résultat d'une action (connexion, changement de mot de passe...) */
export interface ActionResult {
  ok: boolean;
  message: string;
}
