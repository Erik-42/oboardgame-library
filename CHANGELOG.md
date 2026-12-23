# Changelog — O'Boardgame Library

Tous les changements notables de ce projet sont documentés ici.

## [1.0.0] — 2026-12-23

### Ajouté
- Authentification JWT (cookie httpOnly), inscription, connexion, déconnexion, reset de mot de passe, suppression de compte
- Rôles `user` / `admin` et révocation des sessions (`token_version`)
- Catalogue BoardGameGeek avec secours local, import de jeux, sélection aléatoire
- Bibliothèque personnelle (CRUD, statuts : possédé, souhaité, emprunté, joué, prêts)
- Notes et commentaires par jeu
- Formulaire de contact avec copie à l'utilisateur
- Mail de bienvenue après inscription (expéditeur `contact@oboardgame.basillecorp.dev`)
- Migrations de schéma versionnées (001 → 004)
- Rate limiting sur login, register, contact, forgotPassword et endpoints de modification sensibles
- Healthcheck `/api/health`, middleware d'erreur centralisé
- Scripts de sauvegarde et restauration de la base PostgreSQL
- Workflow CI GitHub Actions (tests backend, tests frontend, build frontend)
- Docker Compose pour le déploiement API (PostgreSQL + Node)

### Modifié
- Retrait de `db.sync()` au démarrage : les migrations sont la seule source de vérité
- Suppression du seed de développement `dev@example.com` (migration 004)
- Correction du catalogue BoardGameGeek (variable `game` → `games`)
- Correction des filtres et du tri de la bibliothèque (joueurs, durée)
- Correction de l'édition/suppression de bibliothèque (persistance des champs, `.unwrap()`)
- Gestion de l'expiration de session (401 → déconnexion et redirection)
- Configuration API de production (`VITE_API_BASE_URL`, reverse proxy `/api`)
- Correction du débordement de l'adresse de contact dans le cadre de login

### Corrigé
- Révocation correcte des sessions après suppression de compte ou changement de mot de passe
- Tokens de reset de mot de passe hashés (SHA-256)
- Mass assignment sur les jeux du catalogue (whitelist des champs modifiables)
- Droits admin sur le catalogue global et `/users`
- Intégrité des prêts (dates, emprunteur, retour le même jour accepté)
- CORS : origine du frontend prise en compte

### Décision produit
- PWA : non finalisée pour la v1 (pas de service worker, pas d'icône 512×512). L'annonce PWA est retirée ; la PWA sera réévaluée après la v1.

## [0.1.0] — 2026-12-XX

### Ajouté
- Version initiale du MVP : authentification, catalogue local/BGG, bibliothèque, notes, prêts courants
