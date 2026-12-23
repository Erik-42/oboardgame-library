<div align="center">
</div>
<a name="readme-top"></a>

<!-- PROJECT LOGO -->
<br />
<div align="center">
  <h1>O'Boardgame Library</h1>
  <h4>Version 1.0.0</h4>
  <a href="https://github.com/Erik-42">
    <img src="oboardgame-front-vite/assets/img/logos/logo-oboardgame.png" alt="Logo Files-Project-Generation" width="150" height="150">
  </a>
</div>

<!-- ABOUT THE PROJECT -->

## About The Project

<div align="center">

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Issues][issues-shield]][issues-url]

<br/>

Repo: [![wakatime](https://wakatime.com/badge/github/Erik-42/structure-project-generator.svg)](https://wakatime.com/badge/github/Erik-42/structure-project-generator)
Project: [![wakatime](https://wakatime.com/badge/user/f84d00d8-fee3-4ca3-803d-3daa3c7053a5/project/4560400d-1de2-4e4e-9af4-393e96928dc8.svg)](https://wakatime.com/badge/user/f84d00d8-fee3-4ca3-803d-3daa3c7053a5/project/4560400d-1de2-4e4e-9af4-393e96928dc8)

</div>

Application web de gestion de collection de jeux de société. Le dépôt contient un frontend React (Vite) et une API REST Express / PostgreSQL.

| Dossier | Rôle |
| --- | --- |
| `oboardgame-front-vite` | Frontend actif (React, Redux Toolkit, Vite, PrimeReact) |
| `oboardgame-back-main` | API Express + Sequelize + PostgreSQL |

Le front écoute sur le port **3001**, l’API sur le port **8081**. Auth JWT (cookie httpOnly), catalogue (BoardGameGeek + secours local), recherche, bibliothèque, notes, prêts et contact sont branchés sur l’API.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

## Fonctionnalités

- Catalogue BoardGameGeek (tendances + recherche) avec import local à l’ajout en bibliothèque
- Bibliothèque personnelle (CRUD, statuts, prêts)
- Catalogue et recherche de jeux
- Notes / commentaires par jeu
- Sélection aléatoire
- Contact et mot de passe oublié
- Authentification JWT (cookie)
- PWA : non finalisée pour v1 (reportée — pas de service worker ni d’icône 512×512)

## Technologies utilisées

- **Frontend** (`oboardgame-front-vite`) :
  - React 18
  - Redux Toolkit
  - React Router 6
  - Vite 7
  - Axios
  - PrimeReact / PrimeFlex
  - SASS / CSS BEM

- **Backend** (`oboardgame-back-main`) :
  - Node.js / Express
  - Sequelize + PostgreSQL (`pg`)
  - JWT, bcrypt, cookie-parser, CORS
  - Nodemailer (contact / mot de passe oublié)

## Installation

### Prérequis

- **Node.js 24 LTS** (minimum 24.9+ pour Jest et les modules ESM ; `.nvmrc` fourni)
- npm
- PostgreSQL (le script `resetDB` cible par défaut `localhost:5433`)

### 1. Cloner le dépôt

```bash
git clone https://github.com/Erik-42/oboardgame-library.git
cd oboardgame-library
```

### 2. Base de données (backend)

Créer l’utilisateur et la base PostgreSQL :

```sql
CREATE USER oboardgame WITH PASSWORD 'oboardgame';
CREATE DATABASE oboardgame WITH OWNER oboardgame;
```

Puis :

```bash
cd oboardgame-back-main
cp .env.example .env
# Renseigner PGDATABASE, PGUSER, PGPASSWORD et un JWT_SECRET aléatoire.
# Pour le catalogue BGG : créer une appli sur https://boardgamegeek.com/applications
# puis renseigner BGG_TOKEN=... (Bearer) et BGG_ENABLED=true
npm ci
# Développement uniquement : confirmation explicite requise ; détruit puis recrée les tables avec le seed de dev.
# Le script refuse toujours NODE_ENV=production.
ALLOW_DB_RESET=true npm run resetDB
# Base existante : sauvegarder puis appliquer les migrations sans perdre les données.
# npm run migrate:bgg
# npm run migrate:p0
npm run dev
```

Sans `BGG_TOKEN`, le catalogue utilise la base locale en secours. Avec un jeton valide, `GET /api/boardgame` sert les **tendances** BGG, et `?q=` lance une **recherche** [BoardGameGeek](https://boardgamegeek.com/) (XML API2, appels serveur + cache).

### 3. Frontend

Dans un second terminal :

```bash
cd oboardgame-front-vite
cp .env.example .env   # optionnel
npm ci
npm run dev
```

L’app est disponible sur [http://localhost:3001](http://localhost:3001).  
Le proxy Vite redirige `/api` vers `http://localhost:8081`.

En production, définir `VITE_API_BASE_URL` avec l’URL absolue de l’API, par exemple
`https://api.oboardgame.basillecorp.dev/api`, sauf si un reverse proxy expose `/api`
sur le même domaine que le frontend. Le build Vercel ne fournit pas ce proxy.

Depuis la racine du repo : `npm run dev:back` et `npm run dev:front`, ou `npm test` pour les deux suites.

> Astuce : si `node -v` affiche une ancienne version, utiliser nvm (`nvm use`) avant `npm run dev`.

## Déploiement

Build de production du frontend :

```bash
cd oboardgame-front-vite
npm run build
npm run preview   # optionnel, pour prévisualiser le build
```

Le backend se lance avec `node index.js` après configuration du `.env` et de PostgreSQL.
Pour une base existante, sauvegarder puis appliquer `npm run migrate:p0` avant le redémarrage.
Au démarrage, l’API vérifie les colonnes de session et refuse un schéma ancien.
En production, `JWT_SECRET` (32 caractères minimum), `FRONT_URL`, `PGPASSWORD`, `EMAIL`,
`MAILPASS` et `CONTACT_INBOX` sont obligatoires. Seules `FRONT_URL` et `CORS_ORIGINS`
sont autorisées côté CORS. `COOKIE_SAME_SITE` vaut `strict` par défaut ; `none` est refusé
tant qu’aucune protection CSRF n’est en place. Servir le front et l’API sur le même site,
via un reverse proxy `/api` si nécessaire.

Aucun compte admin n'est créé automatiquement en production. Après avoir créé un compte
par le formulaire d'inscription, promouvez-le avec une requête SQL exécutée par un administrateur :

```sql
UPDATE "user" SET role = 'admin' WHERE email = 'adresse-du-compte@example.com';
```

## Exploitation et industrialisation

### Sauvegarde et restauration de la base

Deux scripts sont disponibles dans `oboardgame-back-main/scripts/` :

- `db-backup.sh` : crée un dump SQL de la base PostgreSQL.
- `db-restore.sh` : restaure un dump vers une base cible.

Exemple de sauvegarde :

```bash
cd oboardgame-back-main
PGPASSWORD=change-me-local bash scripts/db-backup.sh backups/oboardgame_$(date +%Y%m%d).sql
```

Exemple de restauration :

```bash
PGPASSWORD=change-me-local bash scripts/db-restore.sh backups/oboardgame_20261223.sql
```

> **Attention** : la restauration écrase les données de la base de destination. Toujours sauvegarder avant.

### Déploiement staging (Docker Compose)

Le fichier `deploy/docker-compose.yml` permet de déployer l’API et PostgreSQL avec Docker Compose. Les variables obligatoires en production sont `JWT_SECRET`, `FRONT_URL`, `PGPASSWORD`, `EMAIL`, `MAILPASS` et `CONTACT_INBOX`.

```bash
docker compose -f deploy/docker-compose.yml --env-file oboardgame-back-main/.env up -d
```

Avant le premier démarrage sur une base existante : sauvegarder puis appliquer les migrations (`npm run migrate`).

### Intégration continue

Un workflow GitHub Actions (`.github/workflows/ci.yml`) exécute sur chaque push/PR vers `main` : installation des dépendances, application des migrations, tests backend, tests frontend et build frontend.

### Procédure de rollback

En cas de régression :
1. Revenir à la version précédente du code (`git checkout <tag-précédent>`) ou de l’image Docker.
2. Restaurer la sauvegarde prise avant le déploiement (voir ci-dessus).
3. Vérifier `curl http://localhost:8081/api/health` (doit retourner `200`).

## Cache et pagination

Les endpoints de lecture de l’API sont bornés pour éviter des réponses illimitées :

- `GET /api/boardgame` : accepte `limit` (défaut 50, max 100) et `offset` pour la pagination du catalogue local.
- `GET /api/library` : accepte `limit` (défaut 50, max 100) et `offset` pour la pagination de la bibliothèque utilisateur.
- Le catalogue BoardGameGeek est mis en cache côté serveur (TTL différencié : recherche vs tendances) avec secours local en cas d’indisponibilité.

## Tests

Backend (Jest) :

```bash
cd oboardgame-back-main
npm test
```

Frontend (Vitest) :

```bash
cd oboardgame-front-vite
npm test
```

Validation smoke phase 1 (API réelle, serveur back démarré) :

```bash
cd oboardgame-back-main
npm run validate:phase1
```

Mode watch : `npm run test:watch` dans chaque dossier.  
Les tests couvrent d’abord la logique pure (auth JWT, mapping library/boardgame, reducer user) et s’enrichissent au fil des features.

## Contribution

Les contributions sont les bienvenues ! N'hésitez pas à ouvrir une issue ou une pull request.

Made with ❤️ et beaucoup de jeux de société !

## Licence

Ce projet est sous licence GNU Affero General Public License v3.0 - voir le fichier [LICENSE](LICENSE) pour plus de détails.

## Changelog

L’historique des versions est consigné dans [CHANGELOG.md](CHANGELOG.md).

## 👥 Auteur

BasilleCorp - Développement web professionnel

## 📬 Contact

<div align="center">

[![GitHub followers][github followers-shield]][github followers-url]
[![Stargazers][stars-shield]][stars-url]

[![GitHub repo][github repo-shield]][github repo-url]

[![wakatime](https://wakatime.com/badge/user/f84d00d8-fee3-4ca3-803d-3daa3c7053a5.svg)](https://wakatime.com/@f84d00d8-fee3-4ca3-803d-3daa3c7053a5)

[![Github Badge][github badge-shield]][github badge-url]
[![LinkedIn][linkedin-shield]][linkedin-url]

[https://buymeacoffee.com/meseneriko](https://buymeacoffee.com/meseneriko)

<a href="https://buymeacoffee.com/meseneriko">
    <img src="./oboardgame-front-vite/assets/img/logos/qrcode-bmc/bmc_qr.png" alt="Buy My Coffee" width="20%" style="background-color:grey">
</a>  
<p></p>
<p></p>
<a href = 'https://basillecorp.dev'> <img width = '32px' align= 'center' src="./oboardgame-front-vite/assets/img/logos/pro/logo-basille_corp.svg"/>   basillecorp.dev</a>

mesen.erik@gmail.com

</div>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->

[github repo-shield]: https://img.shields.io/badge/Repositories-102-blue
[github repo-url]: https://github.com/Erik-42/Erik-42?tab=repositories
[github badge-shield]: https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white
[github badge-url]: https://github.com/erik-42
[linkedin-shield]: https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white
[linkedin-url]: https://www.linkedin.com/in/erik-mesen/
[github followers-shield]: https://img.shields.io/github/followers/erik-42?style=social
[github followers-url]: https://github.com/erik-42?tab=followers
[stars-shield]: https://img.shields.io/github/stars/erik-42/basillecorp-website?style=social
[stars-url]: https://github.com/erik-42?tab=stargazers
[contributors-shield]: https://img.shields.io/github/contributors/Erik-42/oboardgame-library
[contributors-url]: https://github.com/Erik-42/oboardgame-library/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/Erik-42/oboardgame-library
[forks-url]: https://github.com/Erik-42/oboardgame-library/forks
[issues-shield]: https://img.shields.io/github/issues-raw/Erik-42/oboardgame-library
[issues-url]: https://github.com/Erik-42/oboardgame-library/issues

</div>
