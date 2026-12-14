# Arborescence du projet

```text
My_Daily_Goal_Tracker/
├── app/                                      # Application frontend React + Vite
│   ├── src/
│   │   ├── assets/badges/                    # Illustrations des badges
│   │   │   ├── beginner_badge.png
│   │   │   ├── mid_badge.png
│   │   │   ├── noob_badge.png
│   │   │   └── sigma_badge.png
│   │   ├── components/
│   │   │   ├── layout/Header.tsx             # En-tête et navigation
│   │   │   └── ui/PriorityBadge.tsx          # Badge de priorité réutilisable
│   │   ├── features/
│   │   │   ├── auth/
│   │   │   │   ├── components/
│   │   │   │   │   ├── LoginForm.tsx         # Formulaire de connexion
│   │   │   │   │   └── RegisterForm.tsx      # Formulaire d’inscription
│   │   │   │   ├── hooks/useAuth.ts          # État de session et actions d’authentification
│   │   │   │   ├── schemas/auth.schemas.ts   # Validation Zod des identifiants
│   │   │   │   ├── services/authService.ts  # Appels API d’authentification
│   │   │   │   └── types/auth.types.ts      # Types d’authentification
│   │   │   ├── badges/
│   │   │   │   ├── hooks/useBadges.ts        # Chargement des badges
│   │   │   │   ├── services/badgeService.ts # Appels API des badges
│   │   │   │   └── types/badge.types.ts     # Types des badges
│   │   │   └── goals/
│   │   │       ├── components/
│   │   │       │   ├── GoalForm.tsx          # Création d’objectifs
│   │   │       │   ├── GoalGet.tsx           # Liste hebdomadaire des objectifs
│   │   │       │   ├── GoalGraph.tsx         # Graphique et filtre par priorité
│   │   │       │   └── GradeSheetGet.tsx     # Cartes de notes et formulaire modal
│   │   │       ├── context/GoalsContext.tsx  # État partagé des objectifs
│   │   │       ├── hooks/
│   │   │       │   ├── useGoalGraph.ts       # Statistiques et filtre du graphique
│   │   │       │   ├── useGoals.ts           # Chargement et opérations sur les objectifs
│   │   │       │   └── userGradeSheet.ts     # Chargement et opérations sur les notes
│   │   │       ├── schemas/
│   │   │       │   ├── goal.schemas.ts       # Validation des objectifs
│   │   │       │   └── gradeSheet.schemas.ts # Validation des notes
│   │   │       ├── services/goalService.ts  # Appels API des objectifs et du graphique
│   │   │       └── types/
│   │   │           ├── goal.types.ts         # Types et jours des objectifs
│   │   │           ├── goalGraph.types.ts    # Types des statistiques du graphique
│   │   │           └── gradeSheet.types.ts   # Types des notes
│   │   ├── lib/apiClient.ts                  # Requêtes HTTP, cookies et erreurs API
│   │   ├── pages/
│   │   │   ├── AccountPage.tsx               # Informations du compte et statistiques
│   │   │   ├── AuthPage.tsx                   # Écran de connexion/inscription
│   │   │   └── DashboardPage.tsx             # Tableau de bord
│   │   ├── App.tsx                            # Session et sélection de page
│   │   ├── index.css                          # Styles globaux
│   │   └── main.tsx                           # Point d’entrée React
│   ├── Dockerfile
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.js                         # Proxy /api vers HAProxy dans Compose
├── infra/
│   └── haproxy.cfg                            # Répartition de charge et health checks API
├── server/                                    # API Express, Prisma et PostgreSQL
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── 20260201215714_init_goals/
│   │   │   │   └── migration.sql              # Schéma initial des utilisateurs et objectifs
│   │   │   ├── 20261126180000_weekly_goal_badges/
│   │   │   │   └── migration.sql              # Occurrences hebdomadaires et badges
│   │   │   └── migration_lock.toml
│   │   ├── schema.prisma                      # Modèles User, Goal, Note et Badge
│   │   └── seed.ts                            # Données de démonstration
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── auth.controller.ts             # Connexion, inscription et session
│   │   │   ├── badge.controller.ts            # Endpoints des badges
│   │   │   ├── goal.controller.ts             # Endpoints des objectifs
│   │   │   ├── goalGraph.controller.ts        # Endpoints des statistiques
│   │   │   └── note.controller.ts             # Création, lecture, modification, suppression
│   │   ├── lib/
│   │   │   ├── auth.ts                        # JWT et cookie de session
│   │   │   ├── badgeScheduler.ts              # Planification des badges hebdomadaires
│   │   │   ├── prisma.ts                      # Client Prisma partagé
│   │   │   └── week.ts                        # Calcul des semaines, fuseau Europe/Paris
│   │   ├── middlewares/auth.middleware.ts     # Vérification de l’authentification
│   │   ├── routes/
│   │   │   ├── auth.routes.ts                 # Routes d’authentification
│   │   │   ├── badge.routes.ts                # Routes des badges
│   │   │   ├── goal.routes.ts                 # Routes des objectifs
│   │   │   └── note.routes.ts                 # Routes des notes
│   │   ├── services/
│   │   │   ├── badge.service.ts               # Attribution et consultation des badges
│   │   │   ├── goalGraph.service.ts            # Agrégations pour le graphique
│   │   │   ├── goalOccurrence.service.ts       # Création des occurrences hebdomadaires
│   │   │   ├── goal.service.ts                 # Logique métier des objectifs
│   │   │   └── note.service.ts                 # Logique métier des notes
│   │   ├── index.ts                            # Démarrage de l’API et routes
│   │   └── scheduler.ts                        # Processus dédié au planificateur
│   ├── .env.example                            # Exemple de configuration serveur
│   ├── .gitignore
│   ├── Dockerfile
│   ├── package-lock.json
│   ├── package.json
│   ├── prisma.config.ts
│   └── tsconfig.json
├── .gitignore
├── ARBORESCENCE.md                             # Ce document
├── docker-compose.yml                          # Frontend, HAProxy, API, scheduler et PostgreSQL
├── package-lock.json
├── package.json
└── README.md
```

Les fichiers `.env` locaux, `node_modules/`, `dist/` et autres sorties générées
ne sont pas listés. Les fichiers `.env` peuvent contenir des secrets et ne doivent
pas être ajoutés au dépôt.
