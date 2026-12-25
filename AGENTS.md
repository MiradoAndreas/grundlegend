<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Development database

The Neon database is in development and schema changes do not need to preserve backwards compatibility. Edit `lib/db/schema.ts` and apply schema changes with `npm run db:push`.

Do not run `db:migrate`, `drizzle-kit migrate`, or a Drizzle programmatic migrator. Do not generate or keep migration SQL, snapshots, or journals.

## Leçons animées du cours Systèmes d’exploitation

Pour toute création ou refonte de leçon, applique les principes pédagogiques validés sur les trois premières leçons. Donne à chaque leçon une identité visuelle et narrative propre à son sujet. Travaille uniquement sur les leçons demandées. Cette consigne ne déclenche aucune refonte en série.

### Références à consulter avant de commencer

- **L’intérieur de l’ordinateur** illustre l’exploration d’une machine. Consulte `components/visualization/computer/` et `lib/db/computer-lesson.mjs` pour la composition isométrique, les cadrages, les échanges animés et le guide pédagogique.
- **Qu’est-ce qu’un système d’exploitation ?** illustre les actions simultanées. Consulte `components/visualization/system/` et `lib/db/system-lesson.mjs` pour la synchronisation des requêtes, des réponses, de la file et de l’horloge.
- **Interruptions** montre comment rendre visible un mécanisme abstrait à partir d’un geste familier. Consulte `components/visualization/interruptions/` et `lib/db/interruptions-lesson.mjs`. La touche A s’enfonce, le compteur s’arrête à 3, un marque-page matérialise la sauvegarde, « Pand » devient « Panda » et le compteur reprend à 4.
- Si l’utilisateur fournit une vidéo, examine ses moments clés avant de concevoir la scène. Relève les éléments qui restent en place, les changements de cadrage, les trajets et les actions qui se chevauchent.

### Donner à chaque leçon son propre style

- Pars d’une situation que l’élève reconnaît et d’une question qu’il peut se poser avant de connaître le vocabulaire technique. Fais apparaître le résultat attendu dès la vue d’ensemble.
- Choisis la composition, les objets, les couleurs d’accent, les cadrages et le rythme en fonction du mécanisme. Par exemple, une leçon sur l’ordonnancement peut suivre les tours de passage dans une file, tandis qu’une leçon sur la mémoire peut montrer comment un programme trouve sa place dans des cases. Garde les repères communs du cours et évite de reproduire la disposition ou les accessoires d’une autre leçon par habitude.
- Fais porter l’explication par les objets eux-mêmes. Une touche s’enfonce, une file avance, une case se remplit. Réserve les pastilles aux échanges et les légendes aux repères utiles. Chaque gros plan doit révéler un détail qui explique la suite.
- Introduis une idée principale par étape. Montre d’abord ce qui change, puis donne un nom au mécanisme dans le guide avec des phrases courtes. Si tu utilises une analogie, précise ce qu’elle représente. Ancre le quiz dans un effet que l’élève vient d’observer.

### Une scène et une simulation propres à chaque leçon

1. Choisis un exemple concret qui traverse toute la leçon. Prévois par défaut sept étapes, de la vue d’ensemble au récapitulatif avec quiz corrigé. Pour chaque étape, définis ce qui change à l’écran, ce qui le provoque et ce que l’élève doit comprendre.
2. Construis une scène SVG isométrique dédiée au sujet. Conserve la grille sombre discrète, les volumes en relief, les contours fins, les tons chauds et les légendes en français. Réutilise les composants utiles de `components/visualization/hardware.tsx`. Évite de reprendre le schéma générique à trois stations en changeant seulement ses étiquettes.
3. Garde le même SVG monté entre les étapes. Conserve les positions relatives et l’identité visuelle des objets. Anime le `viewBox` avec GSAP pour passer de la vue générale aux détails et revenir à l’ensemble. Révèle progressivement les circuits, files, couches ou mécanismes internes utiles à l’explication.
4. Fais démarrer automatiquement une simulation en boucle à chaque étape. Les composants travaillent ensemble sans que l’élève ait à choisir une ressource, une application ou une opération. Montre les actions simultanées quand le mécanisme le permet. Respecte les dépendances entre demande, traitement et résultat.
5. Pilote les mouvements, les états visibles et les légendes avec une horloge commune. Fais circuler les messages sur les connexions réelles du dessin. Rends les effets observables, par exemple une file qui avance, une valeur qui change ou un écran qui se met à jour.
6. Conserve les commandes de pause, reprise, déplacement dans le temps et relecture. Tout déplacement doit restituer un état cohérent, y compris en arrière. Respecte `prefers-reduced-motion` avec une vue explicite en pause et une lecture volontaire. Utilise `useGSAP` avec une portée locale et nettoie les animations à chaque changement d’étape.
7. Synchronise le guide latéral avec la scène. Utilise selon le sujet un tableau, une chronologie, du code ou un schéma complémentaire. Explique ce que l’élève observe sans lui demander de déclencher les échanges. Termine par une vue récapitulative et une question avec retour explicatif.

### Intégration et vérification

- Regarde une boucle en mode « Animation seule » sur ordinateur et mobile. Peut-on identifier ce qui déclenche l’action, suivre ses effets et reconnaître le résultat sans lire le guide ? Si un lien reste obscur, retravaille le mouvement, le cadrage ou le rythme avant d’ajouter du texte.
- Sépare les données pédagogiques dans `lib/db/` et les composants, séquences et cadrages dans `components/visualization/<leçon>/`. Intègre la scène dans `components/course/workspace.tsx` et le guide dans `components/course/panels.tsx`. Ne donne pas à la scène une clé React qui change à chaque étape.
- Préserve les slugs, la navigation, les validations existantes et le mode « Animation seule ». Si une synchronisation Neon est nécessaire, limite-la aux leçons demandées. Vérifie le déplacement du quiz et la conservation de son identifiant dans `lib/db/seed.mjs`.
- Complète les tests de contenu et de séquence. Exécute `node lib/db/content.test.mjs`, `npm run typecheck`, `npm run lint` et `npm run build` après les changements de code.
- Parcours toutes les étapes dans un navigateur sur ordinateur et mobile. Vérifie la continuité du SVG, les cadrages, la lisibilité des légendes, les échanges simultanés, la boucle, les commandes, la réduction des animations et le quiz. Contrôle aussi la navigation vers l’étape précédente.
