## Verdict

Le projet est un **MVP avancé**, avec une architecture claire et plusieurs fonctionnalités déjà câblées, mais **pas encore une version 1 finalisable ou publiable en production**. Les principaux risques ne sont pas des fonctionnalités manquantes : ce sont des bugs actifs, des failles d’autorisation, des pertes de données possibles et une industrialisation insuffisante.

J’ai supposé une **v1 publique limitée aux fonctionnalités existantes** : authentification, catalogue local/BGG, bibliothèque, notes et gestion du prêt courant. Aucun fichier source n’a été modifié ; le worktree Git reste propre.

## 1. Cartographie du projet

| Bloc | État constatée |
|---|---|
| Frontend | React 18, Vite 7, Redux Toolkit, PrimeReact, React Router, axios. 16 routes, dont 3 privées, avec lazy loading. |
| Backend | API Express 4, Sequelize 6, PostgreSQL, JWT en cookie httpOnly, bcrypt, Nodemailer. |
| Catalogue | Catalogue local, recherche/filtres, intégration BoardGameGeek et import en base. |
| Bibliothèque | Ajout, suppression, statuts `possédé`, `souhaité`, `emprunté`, `joué`, notes et commentaires. |
| Prêts | Prêt courant dérivé du statut `emprunté`, emprunteur, dates et détection de retard. Pas d’historique de prêts. |
| Compte | Inscription, connexion, déconnexion, reset/change de mot de passe, suppression du compte. |
| Exploitation | Docker Compose, configuration Nginx, service systemd et configuration Vercel, mais pas de CI ni de migrations versionnées. |
| Qualité | Quelques tests unitaires, aucun test de composant ou E2E, pas de lint configuré. |

## 2. Vérifications réellement exécutées

Après installation des dépendances verrouillées avec `npm ci` :

| Contrôle | Résultat |
|---|---|
| Build frontend | **Réussi** avec Vite 7.1.7, 265 modules transformés. |
| Tests frontend | **3 fichiers, 10 tests réussis**. |
| Tests backend | **6 suites sur 7 passent**, 23 tests réussis. La suite `authController.authorize` échoue avant l’exécution de ses tests. |
| Chargement du backend | **Échec sous Node 26.13.1** : `jsonwebtoken` charge `buffer-equal-constant-time@1.0.1`, qui attend `buffer.SlowBuffer`, absent de ce runtime. Le problème est reproductible hors Jest. |
| Syntaxe backend | `node --check` passe sur les fichiers JavaScript. |
| Tests API/PostgreSQL/E2E | **Non exécutés** : aucun `.env` local et PostgreSQL/`psql` ne sont disponibles dans l’environnement. |
| Audit npm | Backend : **24 alertes** dont 2 critiques et 15 hautes. Frontend : **8 alertes** dont 7 hautes. Ces alertes sont à trianguler ; elles ne prouvent pas toutes une exploitation dans ce contexte. |

Le point Node est important : la plage déclarée dans `engines` accepte trop large en pratique. Il faut soit épingler une version LTS validée, soit mettre à jour les dépendances et tester explicitement le runtime cible.

## 3. Bloquants prioritaires

### P0 — à corriger avant une démo ou une publication

1. **Le catalogue BoardGameGeek est cassé.**  
   Dans `oboardgame-back-main/services/bggCatalog.js:14-23`, la fonction reçoit `games` mais utilise `game`. L’erreur `ReferenceError: game is not defined` a été reproduite. Les appels catalogue et sélection aléatoire retombent alors sur le catalogue local, ce qui masque le dysfonctionnement.

2. **Les droits sur le catalogue et les utilisateurs sont insuffisants.**  
   `router/index.js:19,33-36` permet à tout utilisateur authentifié de lister les utilisateurs et de créer, importer, modifier ou supprimer des jeux du catalogue global.  
   `boardgameController.js:230-240` applique directement `req.body` à Sequelize : c’est du *mass assignment*, sans whitelist ni validation. Il faut définir un rôle admin et des règles explicites pour chaque opération.

3. **Les sessions ne sont pas révoquées correctement.**  
   `authController.js:99-123` vérifie le JWT sans recharger l’utilisateur en base. Un token reste donc accepté par `authorize` pendant sept jours après suppression du compte ou changement de mot de passe. La suppression ne efface pas non plus le cookie côté API.

4. **Un compte de développement connu est présent dans les scripts de base.**  
   `data/seeding.sql` crée `dev@example.com` avec le mot de passe `Password1` ; la correspondance bcrypt a été vérifiée. Ce seed est également monté dans l’initialisation Docker. Il doit être séparé du déploiement de production.

5. **Des opérations bibliothèque/prêts peuvent perdre des données.**  
   - `libraryController.js:102-143` : un `PATCH` sans `status` est interprété comme `possédé` et peut effacer les informations de prêt.
   - `libraryController.js:79-83` : les champs emprunteur/date envoyés lors de la création sont ignorés.
   - `libraryController.js:134-136` : impossible de clears correctement une date de retour avec `null`.
   - Les dates et les identifiants ne sont pas suffisamment validés.

6. **Plusieurs parcours frontend sont fonctionnellement incorrects.**  
   - `Library.jsx:173-199` : les filtres joueurs/durée comparent des formats de chaînes incompatibles et le tri de durée est lexicographique.
   - `Library.jsx:311-325` : plusieurs champs modifiables ne sont pas persistés lors de l’édition.
   - `Library.jsx:357-372` et `library_reducer.js` : la suppression n’utilise pas `.unwrap()` et le reducer ne gère pas `removeGameFromLibrary.fulfilled`.
   - `api.js:11-24` : une réponse 401 nettoie le stockage local mais ne déconnecte pas Redux et ne redirige pas l’utilisateur.

7. **La configuration de production n’est pas démontrée.**  
   Le frontend utilise `/api` par défaut (`src/services/api.js:4`), alors que le proxy n’existe que dans Vite dev/preview. `vercel.json:6-10` réécrit les routes vers `index.html`. Si `VITE_API_BASE_URL` n’est pas défini avec une URL absolue dans Vercel, les appels API seront probablement cassés : **à valider sur l’environnement déployé**.  
   Autres problèmes confirmés : `.env.example` backend contient deux `NODE_ENV` avec `production` en dernière position, et Docker Compose ne transmet pas les variables SMTP nécessaires.

### P1 — à traiter avant la mise en production

- **Schéma de données** : `db.sync()` au démarrage coexiste avec `create_table.sql` et `migrate_bgg.sql`. Les modèles et le SQL divergent, notamment sur les contraintes d’unicité library/notes. Il faut des migrations versionnées et une seule source de vérité.
- **Authentification et abus** : rate limiting uniquement par email, facilement détournable, absent sur register/contact/forgotPassword ; mots de passe modifiés par `sanitize-html` ; secrets non validés au démarrage.
- **Email** : le mode mock peut retourner un succès sans envoi réel, y compris si la production est mal configurée. `rejectUnauthorized: false` désactive la validation TLS SMTP.
- **Robustesse API** : suppression async sans gestion d’erreur dans `boardgameController.js:250-260`, pas de middleware d’erreur central, pas de healthcheck, codes HTTP incohérents et messages d’erreur internes exposés.
- **Qualité** : aucun test d’intégration des contrôleurs, aucun test des parcours critiques, pas de CI, pas d’audit d’accessibilité complet.

## 4. Roadmap proposée

Les charges sont indicatives pour un développeur : **S = 1 à 2 jours, M = 3 à 5 jours, L = 1 à 2 semaines**.

| Phase | Travaux principaux | Critère de sortie |
|---|---|---|
| **0. Cadrage — S** | Figer le périmètre v1, les droits du catalogue, le modèle de prêt, la validation email et le choix PWA. Épingler le Node supporté et nettoyer les exemples d’environnement. | Backlog P0 validé et critères de release écrits. |
| **1. Stabilisation fonctionnelle — M** | Corriger BGG, les erreurs async, les filtres/tri, l’édition/suppression Library, les règles de prêt, la déconnexion sur 401 et l’URL API de production. | Les parcours catalogue → bibliothèque, note et prêt/retour fonctionnent en local avec une base réelle. |
| **2. Sécurité et intégrité — L** | Ajouter rôles/whitelists, révocation des sessions, rate limits, validation des entrées, configuration SMTP stricte, migrations, contraintes SQL et suppression du seed de production. Mettre à jour les dépendances signalées. | Tests d’autorisation et de non-régression des données verts ; migration testée sur une copie de base. |
| **3. Qualité et finition UX — M** | Tests unitaires des contrôleurs/services/reducers, tests Supertest avec PostgreSQL jetable, tests Testing Library, puis E2E Playwright. Corriger les états vides/erreur, le message post-inscription, les notes dupliquées et l’accessibilité. | CI verte et parcours critiques automatisés. |
| **4. Industrialisation — M** | CI complète, build Docker immuable, environnement staging, HTTPS/CORS/cookies validés, healthcheck, logs, monitoring, sauvegardes et procédure de rollback. | Déploiement staging validé de bout en bout, restauration de sauvegarde testée. |
| **5. Release — S** | Aligner README/licence/changelog, corriger SEO, documenter l’installation et l’exploitation, bornage du cache/pagination, puis décider de finaliser ou non la PWA. | Tag `v1.0.0` uniquement après validation staging et smoke tests de production. |

## 5. Décisions produit à verrouiller dès la phase 0

1. **Catalogue** : administration réservée aux admins ou contributions communautaires avec modération.
2. **Prêts** : conserver uniquement le prêt courant pour la v1, ou introduire dès maintenant une entité `Loan` si un historique est attendu.
3. **Validation du compte** : implémenter réellement la vérification email ou supprimer le champ `check` et la route `validateAccount`, actuellement non fiable et non utilisée par le frontend.
4. **PWA** : ajouter un service worker et une icône 512×512, ou retirer toute annonce PWA. Le manifest seul ne suffit pas.
5. **Profil** : implémenter l’édition promise par les paramètres ou présenter cette section comme consultative.

## Définition de « finalisé »

La v1 pourra être considérée comme finalisée lorsque :

- les tests, le lint, les builds et les audits CI passent sur le Node épinglé ;
- les parcours inscription/connexion, recherche BGG avec fallback local, ajout en bibliothèque, notation, prêt/retour, reset de mot de passe et suppression de compte passent en E2E sur staging ;
- un utilisateur supprimé ne peut plus utiliser son ancien JWT et un non-admin ne peut pas administrer le catalogue ;
- les migrations, contraintes d’unicité, sauvegardes et restaurations sont testées ;
- l’URL API, les cookies, CORS, SMTP, le monitoring et le rollback sont validés sur le domaine réel ;
- la documentation, la licence et le périmètre PWA correspondent exactement au produit livré.

**Ordre de travail recommandé : commencer par le sprint P0, pas par de nouvelles fonctionnalités.** Tant que les points BGG, sessions, droits, intégrité des prêts et configuration API ne sont pas résolus, un tag `v1.0.0` serait prématuré.

## P0 finalisé

Le correctif est implémenté dans le working tree. **Aucun commit ni déploiement effectué.**

### Changements principaux

- **Sécurité** : sessions JWT révocables, tokens de reset hashés, rôles admin, limitation de login par IP, CORS restreint, validation des secrets et refus de `SameSite=None` sans CSRF.
- **Backend** : erreurs async centralisées, autorisation admin sur le catalogue global et `/users`, validation des payloads, conflits en 409, contrôle du schéma au démarrage.
- **Données** : migration P0 idempotente et reset DB protégé par `ALLOW_DB_RESET=true`, avec refus systématique en production.
- **Frontend** : filtres et tri corrigés, suppressions avec feedback, expiration de session gérée, configuration API de production et prêts validés par date calendrier — le retour le jour même est désormais accepté.
- **Runtime** : Node **24.9+**, bcrypt 6, Nodemailer 11, React Router 7, Axios 1.22 et Vite 7.3.8. Node 24 est requis par Jest pour charger les modules ESM du sanitizer.

### Vérifications exécutées

| Contrôle | Résultat |
|---|---|
| `npm ci` backend et frontend | OK |
| `npm test` racine | **16 suites / 61 tests backend**, **7 fichiers / 22 tests frontend** |
| Node 24.24 | Mêmes tests verts |
| Build frontend | **284 modules**, Vite 7.3.8 |
| Audit des dépendances de production | **0 backend, 0 frontend** |
| Syntaxe, Compose, diff, script DB et smoke tests CORS/bcrypt/SMTP/UUID | OK |

Les audits incluant les outils de développement conservent **12 alertes backend** et **17 frontend**, principalement Jest, Vitest, jsdom et leurs dépendances transitives. Les deux critiques frontend restantes concernent Vitest/tinypool, pas les dépendances déployées.

### Avant une mise en production

1. Sauvegarder PostgreSQL puis appliquer `npm run migrate:p0` **avant** de démarrer la nouvelle API. La migration n’a pas pu être exécutée sur une vraie base ici.
2. Configurer les secrets, SMTP, BGG, `FRONT_URL`, `CORS_ORIGINS` et `VITE_API_BASE_URL`.
3. Prévoir un reverse proxy **same-site `/api`**, ou implémenter une protection CSRF avant toute architecture cross-site.
4. Valider le rewrite Vercel et effectuer les parcours E2E avec PostgreSQL, SMTP et BGG réels.

La procédure à jour est documentée dans `README.md`.