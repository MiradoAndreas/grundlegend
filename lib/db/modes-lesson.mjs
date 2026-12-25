const sequence = [
  [
    "L’atelier",
    0,
    "Pourquoi le chronomètre continue-t-il ?",
    "Léa dessine une fleur pendant qu’un chronomètre tourne. Elle enregistre son dessin. Juste après, un bug ferme l’atelier de dessin. Pourtant, les secondes continuent de défiler.",
    "Les deux applications sont séparées. Pour comprendre ce qui protège le chronomètre, suivons le processeur qui exécute le dessin.",
    "Le chronomètre fonctionne sur un autre cœur. L’indicateur de mode suit uniquement le cœur qui s’occupe du dessin.",
  ],
  [
    "Le dessin",
    1,
    "Ajouter un pétale",
    "L’application colore les pétales dans une zone de mémoire où elle a le droit d’écrire. Le processeur exécute ses instructions en mode utilisateur.",
    "Dans ce mode, l’application peut calculer et modifier ses propres données. Le processeur vérifie les droits d’accès à la mémoire à chaque opération.",
    "Le dessin se forme dans la mémoire de travail. Le fichier de Léa est encore vide.",
  ],
  [
    "La demande",
    1,
    "Enregistrer la fleur",
    "Léa choisit « Enregistrer ». Pour écrire dans son fichier, l’application demande un service au système. Cette demande s’appelle un appel système.",
    "Le processeur passe en mode noyau. Il commence à exécuter le code prévu par le système pour recevoir la demande. L’application attend le résultat.",
    "Le sélecteur montre le mode du processeur. L’application ne reçoit jamais les privilèges du noyau.",
  ],
  [
    "Le retour",
    2,
    "Deux modes, un seul processus",
    "Le noyau vérifie que le fichier est ouvert en écriture et que les données sont accessibles. Ici, il accepte l’écriture. Une copie de la fleur apparaît dans le fichier.",
    "Le processeur revient en mode utilisateur. L’application reprend juste après sa demande. Son numéro de processus, appelé PID, est toujours 42.",
    "Le mode indique quels privilèges sont actifs. Le PID identifie le processus qui a fait la demande.",
  ],
  [
    "Le blocage",
    3,
    "Un coup de pinceau au mauvais endroit",
    "À cause d’un bug, l’application tente de colorier le modèle original au lieu de sa copie. La page de mémoire qui contient le modèle est accessible en lecture seule.",
    "Le processeur bloque l’écriture avant qu’elle ne modifie la page. Il passe en mode noyau pour signaler le problème. Cette entrée involontaire s’appelle une exception.",
    "Le cadenas représente les permissions de la page en mémoire. Le modèle garde ses couleurs d’origine.",
  ],
  [
    "La protection",
    4,
    "Seul l’atelier se ferme",
    "Le noyau examine la faute. Ici, il ne peut pas autoriser l’écriture. Linux envoie alors au processus 42 un signal appelé SIGSEGV.",
    "Dans cet exemple, le comportement par défaut s’applique. Le processus de dessin se termine. Le chronomètre poursuit son travail et le fichier déjà enregistré reste intact.",
    "Certaines fautes de mémoire peuvent être résolues. Le noyau laisse alors le programme reprendre.",
  ],
  [
    "Bilan",
    4,
    "Deux raisons de passer en mode noyau",
    "Pour enregistrer la fleur, l’application a demandé un service. Pour protéger le modèle, le processeur a interrompu une écriture interdite.",
    "Dans les deux cas, le noyau a pris la main. Après l’enregistrement, le même processus a repris son dessin avec le numéro 42.",
    "Le passage en mode noyau crée-t-il forcément un nouveau processus ?",
  ],
];
export const modesLesson = {
  chapter: 1,
  slug: "modes",
  title: "Mode utilisateur et mode noyau",
  intro:
    "L’application de dessin de Léa se ferme soudain. Comment son ordinateur protège-t-il le reste de son travail ?",
  diagram: "modes",
  minutes: 7,
  labels: [
    "Dessin",
    "Mode utilisateur",
    "Mode noyau",
    "Modèle protégé",
    "Chronomètre",
  ],
  objectives: [
    "Observer l’isolation des applications",
    "Comprendre les deux modes",
    "Distinguer mode et processus",
    "Reconnaître une exception",
    "Expliquer comment le noyau réagit",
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
                  label: "Oui, chaque mode a son propre processus.",
                  correct: false,
                  feedback:
                    "Regarde le numéro de l’atelier pendant l’enregistrement. Il reste à 42 quand le processeur change de mode.",
                },
                {
                  label: "Non, le même processus peut reprendre.",
                  correct: true,
                  feedback:
                    "Exact. Le passage en mode noyau change les privilèges du processeur. Ici, le processus 42 reprend après l’écriture.",
                },
              ],
            }
          : {}),
      },
    }),
  ),
};
