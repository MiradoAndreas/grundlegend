const sequence = [
  [
    "La scène",
    0,
    "Une lettre pendant un calcul",
    "Tu écris « Panda ». Il manque le dernier a. Pendant ce temps, un autre programme compte de 1 à 5 sur le même processeur.",
    "Quand tu appuies sur A, le compteur s’arrête un instant à 3. La lettre apparaît, puis le compteur passe à 4. Comment a-t-il gardé sa place ?",
    "Tout est ralenti pour rendre cette courte pause visible.",
  ],
  [
    "La touche",
    1,
    "Que se passe-t-il sous la touche A ?",
    "La touche descend et ferme un contact électrique. Le clavier repère la touche enfoncée et transmet son numéro à l’ordinateur.",
    "Un petit circuit, le contrôleur du clavier, reçoit cette information. Pendant ce trajet, le processeur continue de compter.",
    "La touche est marquée A. La lettre affichée dépendra aussi de la touche Majuscule.",
  ],
  [
    "Le signal",
    1,
    "Comment prévenir le processeur ?",
    "Le contrôleur a reçu la frappe. Il envoie un signal au processeur pour lui dire qu’une touche attend. C’est une demande d’interruption.",
    "Le processeur termine le calcul en cours. Le compteur atteint 3 juste avant la pause.",
    "L’éclair orange représente l’alerte. Le numéro de la touche attend encore dans le contrôleur.",
  ],
  [
    "La pause",
    2,
    "Un marque-page pour le calcul",
    "Imagine que tu fermes un livre en gardant un doigt sur la page. Le processeur et le noyau font quelque chose de semblable pour le programme.",
    "Ils gardent la valeur 3 et l’endroit où poursuivre le calcul. Ces informations font partie du contexte du programme.",
    "Le marque-page représente la sauvegarde. Le processeur reste actif pendant la pause du compteur.",
  ],
  [
    "La frappe",
    3,
    "Quelle touche a été pressée ?",
    "Le processeur exécute un petit programme du noyau appelé gestionnaire d’interruption. Il lit le numéro de la touche dans le contrôleur.",
    "Le système transmet ensuite la frappe à l’application qui reçoit le texte. Ici, c’est l’éditeur où tu écrivais « Pand ».",
    "L’éclair a attiré l’attention du processeur. La lecture du numéro permet maintenant d’identifier la touche A.",
  ],
  [
    "Le retour",
    4,
    "« Panda » est complet. Et le calcul ?",
    "Ici, l’éditeur obtient son tour. Avec le clavier en minuscules, la touche A donne un a. Le curseur avance d’une place.",
    "Quand le programme de calcul reprend, le système lui rend sa valeur et sa position. Il ajoute 1 à 3, puis continue jusqu’à 5.",
    "L’ordre choisi ici permet de voir la lettre avant la reprise. Sur une autre machine, l’affichage pourrait arriver plus tard.",
  ],
  [
    "Bilan",
    4,
    "Une pause sans perdre le fil",
    "Une frappe arrive. Le contrôleur prévient le processeur, qui suspend le calcul et traite la demande avec le noyau.",
    "La lettre complète « Panda ». Le compteur reprend à 4.",
    "Pourquoi le compteur peut-il passer de 3 à 4 après la pause ?",
  ],
];
export const interruptionsLesson = {
  chapter: 1,
  slug: "interruptions",
  title: "Interruptions",
  intro:
    "Tu tapes la dernière lettre de « Panda » pendant que l’ordinateur compte. Comment fait-il pour ne pas perdre le fil ?",
  diagram: "interruptions",
  minutes: 6,
  labels: [
    "Clavier",
    "Contrôleur du clavier",
    "Processeur",
    "Compteur",
    "Éditeur",
  ],
  objectives: [
    "Repérer la pause du calcul",
    "Suivre la frappe et le signal",
    "Comprendre la sauvegarde",
    "Découvrir le rôle du noyau",
    "Expliquer la reprise du calcul",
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
                  label: "Le clavier lui renvoie le nombre 3.",
                  correct: false,
                  feedback:
                    "Le clavier indique la touche pressée. C’est le système qui a conservé le 3 et la prochaine instruction du calcul.",
                },
                {
                  label: "Le système a gardé sa place dans le calcul.",
                  correct: true,
                  feedback:
                    "Exact. Le processeur retrouve le 3 et l’instruction qui ajoute 1. Il peut donc continuer à 4.",
                },
              ],
            }
          : {}),
      },
    }),
  ),
};
