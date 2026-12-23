# Procédure d'industrialisation — Phase 4 (P4)

Ce document résume les travaux effectués pour le P4 et la procédure à suivre pour déployer en staging, sauvegarder, restaurer et procéder à un rollback.

## 1. Ce qui a été mis en place (fichiers créés, non commités)

| Fichier | Rôle |
|---------|------|
| `oboardgame-back-main/scripts/db-backup.sh` | Sauvegarde de la base PostgreSQL (via `pg_dump` ou `docker exec`) |
| `oboardgame-back-main/scripts/db-restore.sh` | Restauration d'une sauvegarde vers une base cible |
| `.github/workflows/ci.yml` | Workflow CI GitHub Actions (tests back + front + build front) |

> **Note importante** : le dossier `.github/` est actuellement ignoré par `.gitignore` (commit `0a820c9`, blocage OAuth App sur GitHub). Pour suivre ce fichier, utilisez `git add -f .github/workflows/ci.yml` ou retirez `.github/` du `.gitignore`.

## 2. Déploiement staging (Docker Compose)

Le fichier `deploy/docker-compose.yml` existe déjà et est configuré pour la production/staging :

- Base PostgreSQL 16 avec volume persistant (`oboardgame_pg`)
- API Node 24 alpine, `NODE_ENV=production`, `DB_SYNC=false`
- Variables requises en production : `JWT_SECRET`, `FRONT_URL`, `EMAIL`, `MAILPASS`, `CONTACT_INBOX`, `PGPASSWORD`
- Healthcheck sur la base (`pg_isready`) et l'API (`/api/health`)
- CORS restreint, cookies `SameSite=strict` en production

**Commande de déploiement :**
```bash
cd /home/erik/Documents/Dev/oboardgame-library
docker compose -f deploy/docker-compose.yml --env-file oboardgame-back-main/.env up -d
```

**Avant le premier démarrage en production :**
1. Sauvegarder la base existante si une migration a déjà été appliquée.
2. Appliquer les migrations : `npm run migrate` (ou `node scripts/migrate.js`).
3. Vérifier que `validateEnv` passe (toutes les variables production renseignées).

## 3. Sauvegarde de la base

### Manuel (hôte avec psql/pg_dump)
```bash
cd /home/erik/Documents/Dev/oboardgame-library/oboardgame-back-main
PGPASSWORD=change-me-local bash scripts/db-backup.sh backups/oboardgame_$(date +%Y%m%d).sql
```

### Via Docker (conteneur pong-ai-postgres)
Le script détecte automatiquement le conteneur si `pg_dump` n'est pas sur l'hôte.

### Automatisation (cron)
Exemple d'entrée crontab (quotidien à 3h) :
```cron
0 3 * * * cd /home/erik/Documents/Dev/oboardgame-library/oboardgame-back-main && PGPASSWORD=change-me-local bash scripts/db-backup.sh
```

## 4. Restauration de la base

```bash
cd /home/erik/Documents/Dev/oboardgame-library/oboardgame-back-main
PGPASSWORD=change-me-local bash scripts/db-restore.sh backups/oboardgame_20261223.sql
```

> **Attention** : la restauration écrase les données de la base de destination. Toujours faire une sauvegarde avant.

## 5. Procédure de rollback

En cas de régression après un déploiement :

1. **Rollback applicatif** : revenir à la version précédente de l'image/tag Git (`git checkout <tag-précédent>` ou `docker pull <image:précédente>`).
2. **Rollback de schéma** : il n'y a pas de migration "down" versionnée. Restaurer la sauvegarde prise avant le déploiement (voir §4).
3. **Vérification** : `curl http://localhost:8081/api/health` doit retourner `200`.

## 6. CI (GitHub Actions)

Le workflow `.github/workflows/ci.yml` exécute sur chaque push/PR vers `main` :
1. Backend : `npm ci`, migrations, `npm test`
2. Frontend : `npm ci`, `npm test`, `npm run build`

Pour l'activer, le fichier doit être suivi par Git (voir la note en §1) et le dépôt doit avoir GitHub Actions activé.

## 7. Checklist de sortie P4

- [ ] Scripts de sauvegarde/restauration créés et testés manuellement
- [ ] Workflow CI créé (à committer avec `git add -f`)
- [ ] Déploiement staging validé sur un vrai domaine (à faire par l'utilisateur)
- [ ] Sauvegarde et restauration testées sur une copie de base (à faire par l'utilisateur)
- [ ] HTTPS/CORS/cookies validés sur le domaine réel (déjà configuré dans le code)

## 8. Reste à la charge de l'utilisateur

- Créer un Personal Access Token GitHub avec le scope `workflow` si le fichier `.github/` doit être suivi.
- Pousser les commits sur `origin/main` (la branche est en avance de 4 commits).
- Valider le déploiement staging et la restauration de sauvegarde sur un environnement réel.
