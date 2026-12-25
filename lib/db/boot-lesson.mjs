const sequence = [
  [
    "Le départ",
    0,
    "Pourquoi le bureau se fait-il attendre ?",
    "Léa allume son PC. Le ventilateur tourne déjà, mais l’écran reste noir. Puis des messages apparaissent, suivis de son prénom. Son bureau arrive en dernier.",
    "Pendant ces quelques instants, plusieurs programmes se passent la main. Chacun prépare ce dont le suivant a besoin.",
    "Les messages à l’écran résument ce qui se passe dans la tour. Sur ton ordinateur, un logo peut masquer ces étapes.",
  ],
  [
    "Le bouton",
    1,
    "Le ventilateur démarre en premier",
    "Une pression sur le bouton demande à l’alimentation de fournir du courant aux composants. Le ventilateur se met à tourner et les voyants s’allument.",
    "Dès que les tensions sont stables, le processeur peut commencer à exécuter des instructions. Mais où trouve-t-il la première ?",
    "Même quand le PC est éteint, un petit circuit reste alimenté pour détecter la pression sur le bouton.",
  ],
  [
    "L’UEFI",
    1,
    "Le premier programme est déjà là",
    "La petite puce marquée UEFI contient un programme qui reste en place quand le courant est coupé. Le processeur commence par exécuter ce programme, appelé micrologiciel.",
    "Il prépare la mémoire vive (RAM), repère le disque SSD et suit l’ordre de démarrage enregistré. Sur le PC de Léa, il lance un programme du SSD appelé GRUB.",
    "Les lignes qui s’éclairent montrent les composants que le micrologiciel prépare.",
  ],
  [
    "Le chargeur",
    2,
    "Du disque à la mémoire",
    "Le SSD conserve Linux quand le PC est éteint. Pour démarrer, le processeur a besoin de retrouver le cœur de Linux, le noyau, en mémoire vive.",
    "GRUB joue le rôle de chargeur. Il copie en RAM le noyau et les premiers outils dont celui-ci aura besoin. Puis il donne la main au noyau.",
    "Les cases de la RAM se remplissent. L’original reste sur le SSD pour le prochain démarrage.",
  ],
  [
    "Linux",
    3,
    "Qui prépare l’écran de connexion ?",
    "Le noyau prend le contrôle du matériel grâce aux pilotes. Il lance ensuite le premier programme en dehors du noyau. Sur ce PC, c’est systemd.",
    "systemd démarre les services utiles. Certains travaillent en même temps, comme le son et le réseau. Le gestionnaire de connexion peut alors proposer le compte de Léa.",
    "Le premier processus de l’espace utilisateur porte le numéro 1, appelé PID 1. Le réseau peut encore démarrer quand Léa se connecte.",
  ],
  [
    "La session",
    4,
    "Le PC est prêt. Et le bureau de Léa ?",
    "L’écran affiche le prénom de Léa. Le système fonctionne déjà, mais ses applications et ses dossiers personnels ne sont pas encore ouverts.",
    "Léa saisit son mot de passe. Après vérification, le système ouvre sa session et affiche son bureau avec son fond d’écran.",
    "Sur un PC partagé, une autre personne retrouverait son propre bureau en choisissant son compte.",
  ],
  [
    "Bilan",
    4,
    "Du bouton au bureau",
    "L’alimentation met la machine en marche. L’UEFI prépare le matériel et lance GRUB. Le chargeur place le noyau en mémoire.",
    "Linux démarre ses services. Le gestionnaire de connexion vérifie ensuite l’identité de Léa pour ouvrir sa session.",
    "Qui a copié le noyau du SSD vers la RAM avant le démarrage de Linux ?",
  ],
];
export const bootLesson = {
  chapter: 1,
  slug: "demarrage",
  title: "De la mise sous tension à la connexion",
  intro:
    "Léa appuie sur le bouton de son PC. Que se passe-t-il entre le premier voyant et l’apparition de son bureau ?",
  diagram: "boot",
  minutes: 7,
  labels: ["Alimentation", "UEFI", "SSD", "RAM", "Linux", "Session de Léa"],
  objectives: [
    "Reconnaître les étapes du démarrage",
    "Comprendre le rôle de l’UEFI",
    "Suivre le chargement du noyau",
    "Relier le noyau aux services",
    "Distinguer démarrage et connexion",
  ],
  steps: sequence.map(
    ([name, objective, title, body, detail, note], focus) => ({
      position: focus + 1,
      title,
      body,
      objective,
      headers: [],
      rows: [],
      note: focus === 6 ? "" : note,
      presentation: {
        name,
        detail,
        focus,
        nodes: [],
        ...(focus === 6
          ? {
              question: note,
              quiz: [
                {
                  label: "GRUB, le chargeur",
                  correct: true,
                  feedback:
                    "Exact. GRUB remplit les cases de la RAM, puis le noyau peut prendre la main.",
                },
                {
                  label: "Le gestionnaire de connexion",
                  correct: false,
                  feedback:
                    "Quand le prénom de Léa apparaît, Linux fonctionne déjà. C’est GRUB qui a copié le noyau en mémoire.",
                },
              ],
            }
          : {}),
      },
    }),
  ),
};
