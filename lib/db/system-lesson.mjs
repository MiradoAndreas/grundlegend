const sequence = [
  [
    "Le système",
    0,
    "Qui partage la machine ?",
    "Tu ouvres une photo pendant qu’un morceau continue de jouer. Le navigateur et le lecteur audio ont tous les deux besoin du processeur et de mémoire.",
    "Le système d’exploitation organise ce partage. Son noyau, au centre de la scène, coordonne les ressources et protège les programmes les uns des autres.",
    "Pendant que le disque prépare la photo, le processeur peut continuer à faire avancer le lecteur audio.",
  ],
  [
    "Les couches",
    1,
    "Entre les applications et le matériel",
    "Le navigateur, le lecteur audio et l’éditeur s’exécutent dans l’espace utilisateur. Ils peuvent calculer directement, mais leurs droits sont limités.",
    "Pour lire un fichier ou envoyer du son, ils passent par une interface du noyau. Celui-ci vérifie les droits et fait appel aux pilotes qui connaissent les périphériques.",
    "Les demandes franchissent la frontière en direction du noyau. Les réponses reviennent vers l’application qui les a envoyées.",
  ],
  [
    "La demande",
    2,
    "Comment lire une photo ?",
    "Le navigateur ouvre photo.jpg en lecture. Si le noyau accepte, il renvoie un numéro appelé descripteur de fichier. Le navigateur peut alors demander les premiers octets avec read.",
    "Un appel système transfère temporairement le contrôle au noyau. Si l’ouverture est refusée, le navigateur ne reçoit aucun descripteur utilisable.",
    "Au premier essai, le navigateur reçoit 4 096 octets. Au second, le noyau refuse l’ouverture et renvoie l’erreur EACCES.",
  ],
  [
    "Le CPU",
    3,
    "Chacun son tour sur le CPU",
    "P1, P2 et P3 représentent trois processus prêts à calculer. Dans ce modèle à un seul cœur et un seul fil matériel, un seul s’exécute à la fois.",
    "L’ordonnanceur accorde une tranche de temps au premier. À son expiration, le noyau sauvegarde son état, le replace en fin de file et reprend le suivant.",
    "À chaque tour de l’horloge, le processus suivant quitte la file et prend la main sur le CPU.",
  ],
  [
    "La mémoire",
    3,
    "À qui appartient ce cadre ?",
    "Le noyau attribue des blocs de mémoire physique, appelés cadres, aux pages des programmes. La couleur indique le propriétaire de chaque cadre privé.",
    "Ici, P2 tente d’écrire. Si le cadre appartient à P1, la protection mémoire bloque l’accès et signale une faute au noyau. Les données de P1 restent intactes.",
    "Le vert signale une écriture autorisée dans un cadre de P2. Le rouge indique une tentative bloquée dans un cadre de P1.",
  ],
  [
    "Les E/S",
    3,
    "Du clavier à l’écran",
    "Tu appuies sur une touche. Le contrôleur signale l’événement, le pilote le traduit et le système le transmet à l’application active. Celle-ci demande ensuite de mettre à jour l’écran.",
    "Une lecture de fichier suit un autre trajet. Si les données manquent en mémoire, le noyau sollicite le stockage et attend la fin du transfert.",
    "La touche passe par le pilote du clavier. La photo passe par le disque et la mémoire avant d’apparaître à l’écran.",
  ],
  [
    "La carte",
    4,
    "Retrouve les rôles du système",
    "Les applications demandent des services au noyau. Il partage le processeur, protège la mémoire et coordonne les échanges avec les périphériques.",
    "Les repères numérotés situent les prochains chapitres sur la machine.",
    "Qui choisit la prochaine tâche à exécuter sur le processeur ?",
  ],
];

export const systemLesson = {
  chapter: 1,
  slug: "role-du-systeme",
  title: "Qu’est-ce qu’un système d’exploitation ?",
  intro:
    "Comment lire une photo sans interrompre la musique ? Suis le noyau pendant qu’il partage le processeur, la mémoire et les périphériques.",
  diagram: "system-map",
  minutes: 8,
  labels: [
    "Processus",
    "CPU",
    "Ordonnancement",
    "Mémoire",
    "Périphériques",
    "Noyau",
  ],
  objectives: [
    "Comprendre le rôle du système",
    "Situer le noyau entre applications et matériel",
    "Suivre un appel système",
    "Partager le CPU, la mémoire et les E/S",
    "Relier les ressources aux chapitres",
  ],
  steps: sequence.map(([name, objective, title, body, detail, note], i) => ({
    position: i + 1,
    title,
    body,
    objective,
    headers: [],
    rows: [],
    note: i === 6 ? "" : note,
    presentation: {
      name,
      detail,
      nodes: [],
      focus: i,
      ...(i === 6
        ? {
            question: note,
            quiz: [
              {
                label: "L’application active",
                correct: false,
                feedback:
                  "Une application peut demander du temps CPU, mais elle ne choisit pas sa place dans la file.",
              },
              {
                label: "L’ordonnanceur du noyau",
                correct: true,
                feedback:
                  "Exact. L’ordonnanceur choisit une tâche prête et le noyau restaure son contexte.",
              },
            ],
          }
        : {}),
    },
  })),
};
