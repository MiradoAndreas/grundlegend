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
npm run db:seed
```

La seconde commande initialise le thème « Systèmes d’exploitation ». Le fichier `lib/db/chapters.json` décrit les chapitres et `lib/db/content.mjs` fournit les leçons, leurs étapes, les tableaux et les légendes. Le cours contient 10 chapitres et 55 leçons. Les deux premières leçons suivent chacune une scène animée en sept étapes. Les 53 suivantes proposent trois observations et un quiz corrigé. Les configurations des scènes proviennent des observations dans `content.mjs`. Les composants SVG, les animations GSAP et les expériences interactives se trouvent dans `components/visualization/`. Lancez `node lib/db/content.test.mjs` pour vérifier le plan et les présentations.

Le chargement est transactionnel. Conservez les slugs et les positions des étapes lors des mises à jour pour préserver les validations.

Le thème conserve la table historique `lessons`. Chaque chapitre regroupe plusieurs entrées de `chapter_lessons`. Chaque entrée possède des étapes ordonnées dans `lesson_steps`. Les anciennes leçons et étapes retirées du plan conservent leurs validations avec une position négative. Le plan ne compte que les positions positives. Le quiz est une nouvelle validation obligatoire pour terminer chaque leçon.

Le bouton « Suivant » valide uniquement l’étape affichée. Les numéros permettent de naviguer librement. Le pourcentage global correspond aux étapes validées dans `step_progress`. Le plan compte les leçons entièrement terminées. Le cookie HttpOnly `grundlegend` identifie le navigateur pendant un an après la dernière validation. Sa suppression fait perdre l’accès à cette progression.

Si la connexion à Neon expire avec `ETIMEDOUT` sous Node.js, relancez la commande avec `NODE_OPTIONS=--network-family-autoselection-attempt-timeout=2500 npm run db:push`.

## shadcn/ui

Le projet utilise Base UI, le style Nova et les icônes Lucide. Les alias sont définis dans `components.json`. Les couleurs et les rayons se règlent dans `app/globals.css`. Tailwind CSS 4 est chargé par Turbopack dans `next.config.ts`.

Pour ajouter un composant du registre officiel, par exemple un badge, exécutez cette commande à la racine du projet.

```sh
npx shadcn@latest add @shadcn/badge
```

## Navigation

Utilisez le menu sur petit écran ou Ctrl+B (⌘B sur Mac) pour ouvrir ou réduire le plan. Sur mobile, Échap ferme le panneau.

| Écran           | Route         |
| --------------- | ------------- |
| Explorer        | `/`           |
| Leçon guidée    | `/lecon`      |
| Étape | `/lecon/[slug]/[chapter]/[lesson]?etape=1` |
| Recherche       | `/recherche`  |
| Langue du cours | `/langue`     |

Les pages partagent l’en-tête de `components/header.tsx`. Le layout partagé `components/course/course-layout.tsx` gère le plan à gauche, en mode compact de 768 à 1 260 px et en panneau superposé sous 768 px. Les schémas SVG sont rendus avec les données de la leçon.
