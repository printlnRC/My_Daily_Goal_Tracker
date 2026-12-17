## Configuration du serveur

Docker Compose lit les variables PostgreSQL et `JWT_SECRET` dans le fichier `.env`
à la racine du dépôt. Générez un secret JWT d’au moins 32 octets avec
`openssl rand -base64 48`; ne publiez jamais cette valeur. Le serveur refuse de
démarrer si le secret est absent ou trop court.

En production, configurez `CLIENT_ORIGIN` avec l’origine HTTPS exacte de l’application.
Les sessions sont transmises dans un cookie `HttpOnly`, et non dans `localStorage`.

## Mise à l’échelle avec Docker Compose

Le service `server` peut être répliqué derrière HAProxy. HAProxy publie l’API sur le
port 5000, détecte les backends via le DNS Docker et distribue les requêtes entre
jusqu’à 10 réplicas. Le planificateur de badges tourne séparément dans un seul service.

Depuis la racine du dépôt, démarrez l’application avec un serveur :

```bash
docker compose up --build -d
```

Démarrez ou redimensionnez le backend à trois réplicas :

```bash
docker compose up --build -d --scale server=3
docker compose ps
```

Le frontend reste sur `http://localhost:5173`, l’API sur `http://localhost:5000`.
Vérifiez la santé de l’API avec `curl http://localhost:5000/health`.
Le nombre de réplicas est réglé manuellement : Compose ne fait pas d’auto-scaling.
PostgreSQL reste une instance unique, partagée par les réplicas, et peut devenir le
prochain goulot d’étranglement.

## Dépannage d’une erreur 503

Juste après un redémarrage, HAProxy peut répondre temporairement `503` pendant que
les backends démarrent et passent leur healthcheck. Vérifiez leur état :

```bash
docker compose ps
docker compose logs --tail=80 api server
curl -i http://localhost:5000/health
```

`/health` doit répondre `200`. Si les services `server` sont arrêtés ou unhealthy,
consultez leurs logs puis relancez-les en conservant le nombre souhaité de réplicas :

```bash
docker compose up -d --scale server=3
```

Répétez `--scale server=3` avec les commandes `docker compose up` si vous voulez
garder trois instances. Sans cette option, Compose peut revenir au nombre par défaut.
Une réponse `401` sur `/api/notes` sans session est normale; ce n’est pas une erreur
de disponibilité comme le `503`.

Pour arrêter les services :

```bash
docker compose down
```

## Badges hebdomadaires

Les coches des objectifs sont enregistrées par semaine. Le dimanche à 23 h 59 min 59 s,
heure de Paris, le serveur calcule le taux de réalisation et attribue au plus un badge :
25 %, 50 %, 75 % ou 100 % (le palier le plus élevé atteint). Les comptes de badges sont
consultables dans l’espace utilisateur. Le serveur tente aussi de rattraper une attribution
manquée au redémarrage lorsqu’il possède déjà des occurrences enregistrées pour la semaine.

Après mise à jour du schéma, sauvegardez la base puis appliquez la migration depuis le dossier
`server` avec `npx prisma migrate deploy`. Pour Docker, exécutez cette commande dans le
conteneur backend avant d’utiliser les routes de badges.

## Déploiement en production

Le fichier `docker-compose.yml` reste réservé au développement local. Il démarre Vite en mode
développement et n’est pas destiné à être exposé sur Internet.

1. Retirez les secrets des fichiers suivis par Git et faites tourner toute valeur déjà publiée.
   Copiez `.env.production.example` vers `.env.production`, générez un mot de passe PostgreSQL
   avec `openssl rand -hex 32` et un secret JWT avec `openssl rand -base64 48`. Réutilisez le
   même mot de passe encodé en hexadécimal dans `POSTGRES_PASSWORD` et `DATABASE_URL`, puis
   renseignez le domaine HTTPS dans `DOMAIN` et `CLIENT_ORIGIN`.
2. Créez le réseau Docker partagé avec le reverse proxy TLS : `docker network create proxy`.
   L’exemple `infra/Caddyfile.example` route le domaine vers les services `web` et `api`.
   Les ports applicatifs ne sont pas publiés par `docker-compose.prod.yml` ; seul le reverse
   proxy doit publier 80/443 et terminer TLS.
3. Lancez le déploiement depuis la racine :

   ```bash
   COMPOSE_FILE=docker-compose.prod.yml COMPOSE_ENV_FILE=.env.production docker compose up --build -d
   ```

   Le service ponctuel `migrate` applique les migrations avant l’API et le planificateur.
   Pour plusieurs instances d’API, utilisez `docker compose ... up --scale server=3 -d`.
   Le rate limiter utilise son stockage mémoire par instance : ajoutez un stockage partagé
   (par exemple Redis) avant de compter sur les limites d’authentification avec plusieurs
   réplicas.

### Sauvegarde et restauration PostgreSQL

Une sauvegarde compressée au format PostgreSQL custom est créée avec :

```bash
./infra/backup-db.sh
```

Le script respecte les variables `COMPOSE_FILE`, `COMPOSE_ENV_FILE` et `BACKUP_DIR` pour
adapter la commande à la production. Conservez les sauvegardes hors du serveur et testez leur
restauration régulièrement. Pour restaurer dans la base sélectionnée par Compose, arrêtez
d’abord l’API et le planificateur, puis lancez cette commande en remplaçant le chemin :

```bash
docker compose exec -T db sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' < backups/goal_tracker_backup.dump
```

La restauration remplace les objets de la base ciblée : vérifiez soigneusement la sélection
du projet et de l’environnement avant de l’exécuter. Pour la production, préfixez la commande
par `COMPOSE_FILE=docker-compose.prod.yml COMPOSE_ENV_FILE=.env.production`.

Le pipeline GitHub Actions `.github/workflows/ci.yml` valide le schéma Prisma, les types, le
lint et les builds frontend/backend à chaque push et pull request.