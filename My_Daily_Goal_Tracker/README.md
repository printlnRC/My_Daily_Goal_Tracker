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