# SAYARA.TN — Showroom automobile de prestige

**Projet_Belhassen_Afli** — Mini-projet universitaire (Angular) de vente de voitures neuves et d'occasion en Tunisie.

**Autrices :** Tasnim Belhassen & Afli Molka
**Année :** 2025 — 2026

---

## 1. Lancer le projet

Le site lit et enregistre ses données sur un **serveur JSON** (fichier `db.json`).
Il faut donc **deux terminaux** :

```bash
npm install          # à faire une fois (et après chaque git pull qui modifie package.json)

# Terminal 1 : serveur JSON (API REST sur http://localhost:3000)
npm run server       # = json-server db.json --port 3000

# Terminal 2 : application Angular
ng serve             # puis ouvrir http://localhost:4200
```

Vérification du serveur : http://localhost:3000/voitures

Autres commandes : `ng build` (build de production, dossier `dist/`), `ng test` (tests unitaires).

### Compte administrateur de démonstration

| Champ | Valeur |
| --- | --- |
| Email | `admin@sayara.tn` |
| Mot de passe | `Sayara2026` |

Le mot de passe peut être modifié depuis **Administration → Mot de passe** (il est
enregistré dans la collection `admins` de `db.json`). Le bouton « Pré-remplir » de la page
de connexion facilite la démonstration.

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

Les pages d'administration sont des **routes enfants** de `/admin` (affichées dans le `<router-outlet>` de `AdminLayout`).

### Organisation du code (`src/app/`)

```
models/        Interfaces TypeScript : Voiture, OptionVoiture, Admin, DemandeEssai...
services/      Services (@Service) : VoitureService, DemandeService, AuthService,
               CompareService, ToastService
guards/        adminGuard / guestGuard (protection des routes admin)
pipes/         prix, dateFr, km, mensualite
utils/         Fonctions de formatage
data/seed.ts   Constantes (images, marques, carburants, carrosseries)
components/    Header, Footer, Logo, CarCard, CompareTray, Modal, Toasts
layouts/       PublicLayout (en-tête + page + pied de page)
pages/         Pages publiques et pages admin (pages/admin/...)
environments/  URL de l'API : http://localhost:3000 (ng serve) ou /api (site déployé)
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

## 3. Données : serveur JSON + HttpClient

Le fichier **`db.json`** (racine du projet) contient les trois collections :
`voitures` (12 véhicules), `demandesEssai` (8 demandes) et `admins` (1 compte).

| Opération | Requête HTTP | Méthode du service |
| --- | --- | --- |
| Liste des voitures | `GET /voitures` | `VoitureService.getVoitures()` |
| Détail d'une voiture | `GET /voitures/:id` | `VoitureService.getVoitureById(id)` |
| Ajout | `POST /voitures` | `VoitureService.addVoiture(v)` |
| Modification | `PUT /voitures/:id` | `VoitureService.updateVoiture(v)` |
| Suppression | `DELETE /voitures/:id` | `VoitureService.deleteVoiture(id)` |
| Demandes d'essai | `GET / POST / PUT / DELETE /demandesEssai` | `DemandeService` |
| Connexion, mot de passe | `GET /admins`, `GET` + `PUT /admins/:id` | `AuthService` |

Chaque méthode renvoie un `Observable` ; l'opérateur `tap` met à jour le signal privé du
service (`_voitures`, `_demandes`), exposé en lecture seule avec `asReadonly()`. Les composants
s'abonnent avec `subscribe()`.

**Site déployé (Vercel)** : il n'y a pas de serveur JSON en ligne. Le fichier `api/index.js`
fournit les mêmes routes sur `/api/...` à partir de `db.json` ; les modifications faites en ligne
restent en mémoire et sont réinitialisées quand le serveur redémarre.

---

## 4. Correspondance avec les exigences pédagogiques Angular

Le tableau ci-dessous sert de support de soutenance et indique, pour chaque
technique exigée, où elle est mise en œuvre (chemins relatifs à `src/app/`).

| Exigence du cahier des charges | Fichier(s) | Mise en œuvre |
| --- | --- | --- |
| Interfaces TypeScript Voiture / OptionVoiture / Admin / DemandeEssai | `models/models.ts` | Interfaces exactes, champs supplémentaires facultatifs |
| Identifiant unique auto-généré | `db.json` / serveur JSON | Généré par le serveur JSON lors du `POST` ; champ non modifiable |
| Signals | services, pages | `signal()`, `computed()`, `effect()`, `linkedSignal()` (pagination du catalogue, sélection du comparateur) |
| Services (`@Service`, `inject`) | `services/*.service.ts` | `VoitureService`, `DemandeService`, `AuthService`, `CompareService`, `ToastService` |
| Accès serveur HTTP | `services/voiture.service.ts`, `demande.service.ts`, `auth.service.ts` | `HttpClient` (`get`, `post`, `put`, `delete`) + `pipe(tap(...))`, `provideHttpClient()` |
| Composant parent → enfant (`input()`) | `pages/cars` → `components/car-card` | La liste passe chaque voiture à une carte enfant `[voiture]` |
| Événement enfant → parent (`output()`) | `components/modal`, `components/logo` | `(closed)`, `(clicked)` |
| Routes liste et détail | `app.routes.ts`, `pages/car-detail` | `/voitures` et `/voitures/:id` : `[routerLink]="['/voitures', v.id]"`, `ActivatedRoute` + `getVoitureById` |
| Navigation par programmation | `pages/admin/login`, `pages/cars`, `admin-layout` | `router.navigate([...])` |
| Routes imbriquées du back-office | `app.routes.ts`, `pages/admin/admin-layout` | `children` + `<router-outlet>` dans le layout admin |
| AuthGuard | `guards/admin.guard.ts` | `CanActivateFn` : redirection vers `/admin/login` sans session |
| Menu visiteur | `components/header` | `routerLink` + `routerLinkActive` |
| Menu administrateur distinct | `pages/admin/admin-layout` | Tableau de bord, véhicules, demandes, mot de passe |
| Pipes personnalisés | `pipes/format.pipes.ts` | `prix`, `dateFr`, `km`, `mensualite` |
| Class binding `[class]` | ex. `components/car-card`, `pages/admin/admin-requests` | Classes selon l'état, la disponibilité, le statut, les filtres |
| Signal Forms | `pages/test-drive`, `pages/admin/admin-cars`, `pages/admin/login`, `pages/admin/admin-password`, `pages/cars`, `components/footer` | `signal` (modèle) + `form()`, `[formRoot]`, `[formField]`, `(submit)`, `value.set()` |
| Validation des Signal Forms | mêmes fichiers | `required`, `email`, `minLength`, `maxLength`, `min`, `max`, `pattern`, `applyEach` (options), `validate` (règles personnalisées) ; erreurs affichées si `invalid() && touched()`, bouton désactivé si `invalid()` |
| Création dynamique de contrôles | `pages/admin/admin-cars` | Ajout / suppression de lignes d'options (`onAddOption()`), validées avec `applyEach` |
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

- **Site en ligne** : sur Vercel, les données modifiées ne sont pas enregistrées durablement
  (pas de serveur JSON en ligne). En local, tout est enregistré dans `db.json`.
- Les photographies sont des images d'illustration issues de banques d'images
  libres ; elles ne correspondent pas toujours au modèle exact annoncé.
- Les chiffres marketing (152 points, 15 ans, 1 240 livraisons) et les
  mensualités sont des données de démonstration indicatives.

---

© 2026 SAYARA.TN — Tasnim Belhassen & Afli Molka.
