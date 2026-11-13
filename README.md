# SAYARA.TN — Showroom automobile de prestige

**Projet_Belhassen_Afli** — Mini-projet universitaire (Angular) de vente de voitures neuves et d'occasion en Tunisie.

**Autrices :** Tasnim Belhassen & Afli Molka
**Année :** 2025 — 2026

---

## 1. Lancer le projet

```bash
npm install      # à faire une fois (et après chaque git pull qui modifie package.json)
ng serve         # puis ouvrir http://localhost:4200
ng build         # build de production (dossier dist/)
ng test          # tests unitaires
```

### Compte administrateur de démonstration

| Champ | Valeur |
| --- | --- |
| Email | `admin@sayara.tn` |
| Mot de passe | `Sayara2026` |

Le compte peut être modifié depuis **Administration → Mot de passe**. Le bouton
« Pré-remplir » de la page de connexion facilite la démonstration.

### Routes (`src/app/app.routes.ts`)

| Route | Accès | Composant |
| --- | --- | --- |
| `/home` | Public | `Home` — Accueil |
| `/voitures` | Public | `Cars` — Catalogue + recherche multicritère |
| `/voitures/:id` | Public | `CarDetail` — Détail d'une voiture |
| `/comparateur` | Public | `Compare` — Comparateur 2 à 3 voitures |
| `/demande-essai` | Public | `TestDrive` — Formulaire d'essai routier |
| `/about` | Public | `About` — À propos, histoire et autrices |
| `/admin/login` | Public | `Login` — Connexion administrateur |
| `/admin/dashboard` | Protégé (`adminGuard`) | `Dashboard` — Tableau de bord |
| `/admin/voitures` | Protégé | `AdminCars` — Gestion du catalogue (CRUD) |
| `/admin/demandes` | Protégé | `AdminRequests` — Suivi des demandes d'essai |
| `/admin/password` | Protégé | `AdminPassword` — Changement de mot de passe |

Les pages d'administration sont chargées à la demande (`loadComponent`).

### Organisation du code (`src/app/`)

```
models/        Interfaces TypeScript : Voiture, DemandeEssai, Admin...
data/seed.ts   Données de démonstration (12 voitures, 8 demandes, 1 admin)
services/      StoreService (données + localStorage, signaux) et ToastService (notifications)
guards/        adminGuard / guestGuard (protection des routes admin)
pipes/         prix, dateFr, km, mensualite
utils/         Fonctions de formatage et de calcul
components/    Header, Footer, Logo, CarCard, CompareTray, Modal, Toasts
layouts/       PublicLayout (en-tête + page + pied de page)
pages/         Pages publiques et pages admin (pages/admin/...)
icons.ts       Icônes Lucide utilisées (paquet @lucide/angular)
```

Tous les styles sont dans `src/styles.css` (globaux).

---

## 2. Ce que contient l'application

### Expérience visiteur

- **Accueil spectaculaire** : hero sombre avec voiture de luxe, perspective et
  inclinaison 3D CSS au survol, apparitions animées, effets lumineux, titre
  « Trouvez la voiture qui vous ressemble », boutons de découverte et de
  comparaison.
- **Voitures populaires**, **dernières arrivées**, **voitures neuves et
  d'occasion**, **marques automobiles** (bandeau défilant), **pourquoi choisir
  SAYARA.TN ?**, **statistiques du showroom**, témoignage et **footer
  professionnel** avec newsletter validée.
- **Catalogue** : recherche combinable marque/modèle + prix maximum, filtres
  état, marque, carburant et carrosserie, tri, pagination, chips de filtres
  actifs et états vides utiles.
- **Détail** : tous les champs de la fiche sont affichés (ID, marque, modèle,
  photo, galerie, prix, année, carburant, description, disponibilité, date
  d'arrivage, options avec inclusion et supplément).
- **Comparateur** : sélection de trois emplacements, comparaison du prix, de la
  mensualité, de l'année, du carburant, de l'état, du kilométrage, de la
  transmission, de la puissance, de la disponibilité, des options et de la
  description. Mise en évidence du meilleur prix et du modèle le plus récent.
- **Demande d'essai** : formulaire entièrement validé (voiture, nom, téléphone,
  email facultatif, date future, consentement), enregistrement réel, référence
  de suivi et message de confirmation. Les demandes créées apparaissent dans le
  back-office.
- **À propos** : histoire, valeurs, showroom et biographies de **Tasnim
  Belhassen** et **Afli Molka**.

### Espace administrateur

- Connexion par email et mot de passe, protection des routes et déconnexion.
- **CRUD complet** des véhicules : ajout, consultation, modification,
  suppression avec confirmation. L'identifiant est **généré automatiquement**
  (format `V-AAAA-000`) et n'est jamais saisi à la main.
- Gestion dynamique des options (nom, prix, inclus).
- Recherche et filtres du catalogue dans le back-office.
- **Demandes d'essai** : liste, recherche, filtre par statut et par véhicule,
  modification du statut (en attente / confirmée / refusée), suppression,
  export CSV.
- **Tableau de bord** : nombre de véhicules, demandes reçues, marques
  représentées, disponibilité, histogramme des véhicules par marque, modèles
  les plus demandés et répartition des statuts des demandes.
- **Changement de mot de passe** avec vérification de l'ancien, règles de
  robustesse et confirmation.
- Restauration des données de démonstration (sans écraser le mot de passe).

---

## 3. Données et persistance

Le projet contient douze véhicules réalistes (BMW, Mercedes-Benz, Audi,
Porsche, Peugeot, Renault, Volkswagen, Range Rover, Tesla, Volvo, Dacia) et huit
demandes d'essai de démonstration.

Le fichier **`db.json`** (racine du projet) regroupe les trois collections
attendues — `voitures`, `demandesEssai` et `admins` — et peut être utilisé
directement avec JSON Server dans une version backend :

```bash
npx json-server --watch db.json --port 3000
```

Dans cette version Angular, les données sont conservées dans le stockage
local (`localStorage`) sous les clés `sayara.voitures.v1`,
`sayara.demandes.v1`, `sayara.admins.v1`, `sayara.session.v1` et
`sayara.compare.v1`.

Ces données sont gérées par le service `StoreService` (`src/app/services/store.service.ts`)
sous forme de **signaux Angular** et sauvegardées automatiquement à chaque modification.

---

## 4. Correspondance avec les exigences pédagogiques Angular

Le tableau ci-dessous sert de support de soutenance et indique, pour chaque
technique exigée, où elle est mise en œuvre (chemins relatifs à `src/app/`).

| Exigence du cahier des charges | Fichier(s) | Mise en œuvre |
| --- | --- | --- |
| Interfaces TypeScript Voiture / OptionVoiture / Admin / DemandeEssai | `models/models.ts` | Interfaces exactes, champs supplémentaires facultatifs |
| Identifiant unique auto-généré | `utils/format.ts`, `services/store.service.ts` | `nextVoitureId`, format `V-2026-013` ; champ non modifiable |
| État réactif / Signals | `services/store.service.ts` | `signal()`, `computed()` et `effect()` (sauvegarde automatique) |
| Services de logique métier | `services/store.service.ts`, `services/toast.service.ts` | CRUD, demandes, authentification, mot de passe, notifications |
| Composant parent → enfant (`input()`) | `pages/cars` → `components/car-card` | La liste passe chaque voiture à une carte enfant `[voiture]` |
| Événement enfant → parent (`output()`) | `components/modal`, `components/logo` | `(closed)`, `(clicked)` |
| Routes liste et détail | `app.routes.ts`, `pages/car-detail` | `/voitures` et `/voitures/:id` (`ActivatedRoute`) |
| Routes imbriquées du back-office | `app.routes.ts`, `pages/admin/admin-layout` | `children` + `<router-outlet>` dans le layout admin, chargement à la demande |
| AuthGuard | `guards/admin.guard.ts` | `CanActivateFn` : redirection vers `/admin/login` sans session |
| Menu visiteur | `components/header` | `routerLink` + `routerLinkActive` |
| Menu administrateur distinct | `pages/admin/admin-layout` | Tableau de bord, véhicules, demandes, mot de passe |
| Pipes personnalisés | `pipes/format.pipes.ts` | `prix`, `dateFr`, `km`, `mensualite` |
| Class binding `[class]` | ex. `components/car-card`, `pages/admin/admin-requests` | Classes selon l'état, la disponibilité, le statut, les filtres |
| Formulaires validés | `pages/test-drive`, `pages/admin/admin-cars`, `pages/admin/login`, `pages/admin/admin-password` | `FormsModule` / `ngModel`, messages d'erreur par champ |
| Recherche multicritère | `pages/cars` | Marque/modèle + prix maximum + filtres, aussi via l'URL (`?marque=BMW`) |
| Comparateur 2 à 3 voitures | `pages/compare` | Trois emplacements, meilleur prix, modèle le plus récent |
| Demande d'essai enregistrée | `pages/test-drive` | Validation, référence `D-1009`, visible dans l'admin |
| CRUD véhicules + recherche admin | `pages/admin/admin-cars` | Ajout, modification, suppression confirmée (`Modal`) |
| Gestion des demandes | `pages/admin/admin-requests` | Recherche, filtres, statut, suppression, export CSV |
| Tableau de bord | `pages/admin/dashboard` | KPI, véhicules par marque, modèles demandés |
| Messages de succès / erreur | `components/toasts`, `services/toast.service.ts` | Notifications sur toutes les actions |
| Responsive | `src/styles.css` | Desktop, tablette et mobile, menu mobile, tableaux défilants |

---

## 5. Travailler à deux avec Git

```bash
git checkout main
git pull                       # récupérer le travail de la binôme
git checkout -b ma-tache       # une branche par tâche
# ... coder ...
git add .
git commit -m "Description"
git push -u origin ma-tache    # puis Pull Request + Merge sur GitHub
```

---

## 6. Limites assumées

- **Pas de backend réseau actif** : le fichier `db.json` est fourni, mais la
  persistance est locale au navigateur (`localStorage`). Pour une version avec
  serveur, remplacer les méthodes de `StoreService` par des appels `HttpClient`
  vers JSON Server, en conservant les mêmes opérations (GET, POST, PUT/PATCH, DELETE).
- Les photographies sont des images d'illustration issues de banques d'images
  libres ; elles ne correspondent pas toujours au modèle exact annoncé.
- Les chiffres marketing (152 points, 15 ans, 1 240 livraisons) et les
  mensualités sont des données de démonstration indicatives.

---

© 2026 SAYARA.TN — Tasnim Belhassen & Afli Molka.
