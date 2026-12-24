# Grundlegend

Projet Next.js avec App Router et TypeScript. Exécutez les commandes depuis la racine du dépôt avec Node.js 24 et npm.

```sh
npm ci
npm run dev
```

Ouvrez [localhost:3000](http://localhost:3000). La page d’accueil se trouve dans `app/page.tsx` et les styles globaux dans `app/globals.css`.

- `npm run lint` vérifie le code avec ESLint.
- `npm run typecheck` vérifie les types TypeScript.
- `npm run build` compile la version de production.
- `npm start` sert la version de production après compilation.

## Base de données Neon

Renseignez dans `.env.local` les variables listées dans `.env.example`. Utilisez l’URL Neon avec pool de connexions (`-pooler` dans le nom d’hôte) pour `DATABASE_URL` et l’URL directe vers la même base pour `DATABASE_URL_UNPOOLED`. Le client Drizzle `db`, disponible via `@/lib/db`, s’utilise dans le code serveur.

Déclarez les tables dans `lib/db/schema.ts`, puis synchronisez le schéma avec la branche Neon de développement. La commande utilise `DATABASE_URL_UNPOOLED`.

```sh
npm run db:push
```

Si la connexion à Neon expire avec `ETIMEDOUT` sous Node.js, relancez la commande avec `NODE_OPTIONS=--network-family-autoselection-attempt-timeout=2500 npm run db:push`.

## shadcn/ui

Le projet utilise Base UI, le style Nova et les icônes Lucide. Les alias sont définis dans `components.json`. Les couleurs et les rayons se règlent dans `app/globals.css`. Tailwind CSS 4 est chargé par Turbopack dans `next.config.ts`.

Pour ajouter un composant du registre officiel, par exemple un badge, exécutez cette commande à la racine du projet.

```sh
npx shadcn@latest add @shadcn/badge
```

## Maquettes

Chaque route présente un état fixe. Seule la barre latérale du cours est interactive. Utilisez le menu hamburger ou Ctrl+B (⌘B sur Mac) pour ouvrir ou réduire le plan. Sur mobile, Échap ferme le panneau.

| Écran           | Route         |
| --------------- | ------------- |
| Explorer        | `/`           |
| Leçon guidée    | `/lecon`      |
| Exercice        | `/exercice`   |
| Correction      | `/correction` |
| Recherche       | `/recherche`  |
| Langue du cours | `/langue`     |

Les pages partagent l’en-tête de `components/header.tsx`. Le layout partagé `components/course/course-layout.tsx` gère le plan à gauche, en mode compact de 768 à 1 260 px et en panneau superposé sous 768 px. Les illustrations de `public/illustrations` proviennent des aperçus de référence en 1440 × 900.
