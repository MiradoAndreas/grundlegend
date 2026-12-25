import type { StepPresentation } from "./schema";

type Step = StepPresentation & {
  title: string;
  body: string;
  tip: string;
};
const all: StepPresentation["focus"] = ["app", "os", "cpu", "ram", "disk"];
const answers = [
  [
    "La version recadrée",
    "Le recadrage était dans la mémoire vive. Elle perd son contenu à l’arrêt. Quelle version a été écrite sur le disque ?",
  ],
  [
    "La photo originale",
    "Exact ! Seule la copie en RAM a changé. Enregistrer aurait permis d’écrire le résultat sur le support de stockage.",
  ],
  [
    "Aucune photo",
    "L’arrêt efface la mémoire vive. Le fichier, lui, existait déjà sur le support de stockage. Essaie encore.",
  ],
];
const scenes: Step[] = [
  {
    name: "Le système",
    title: "Qui organise le travail ?",
    body: "Un système d’exploitation est le logiciel qui organise l’utilisation du matériel et fournit des services aux applications. Windows, Linux et Android en sont des exemples. On l’abrège souvent en OS, pour Operating System.",
    detail:
      "Imagine que tu ouvres une photo pendant que tu écoutes de la musique. Les deux applications ont besoin du processeur pour exécuter leurs instructions et de mémoire pour travailler. Le système répartit ces ressources et protège l’espace de chacune.",
    tip: "La galerie est une application. Android est le système qui lui permet, entre autres, d’accéder à tes photos.",
    caption: "Au centre, le système coordonne les ressources de l’ordinateur.",
    focus: all,
    route: [
      ["app", "os", "Demande"],
      ["os", "cpu", "Temps CPU"],
      ["cpu", "os", "Résultat"],
      ["os", "ram", "Écriture"],
      ["ram", "os", "Données"],
      ["os", "disk", "Lecture"],
    ],
  },
  {
    name: "Le noyau",
    title: "Entre la galerie et le matériel",
    body: "Tu touches une miniature dans la galerie. L’application connaît le nom de la photo, mais elle ignore où ses données sont rangées sur le support de stockage. Comment les récupérer ?",
    detail:
      "Elle s’adresse au noyau, la partie du système qui contrôle l’accès aux ressources. La galerie fonctionne avec des droits limités, dans ce qu’on appelle l’espace utilisateur. Le noyau peut, lui, commander le matériel grâce à des logiciels spécialisés appelés pilotes.",
    tip: "Si tu changes de modèle de disque, le pilote peut changer. La galerie continue à demander un fichier de la même manière.",
    caption: "La galerie adresse sa demande au noyau du système.",
    focus: ["app", "os"],
    route: [["app", "os", "Ouvrir la photo"]],
    view: [97, 3, 446, 328],
  },
  {
    name: "Les droits",
    title: "Peut-on ouvrir cette photo ?",
    body: "La galerie demande l’ouverture de vacances.jpg en lecture. Pour transmettre cette demande au noyau, elle utilise un appel système, souvent par l’intermédiaire d’une bibliothèque.",
    detail:
      "Le noyau cherche le fichier et vérifie les droits d’accès. Si la lecture est autorisée, il renvoie un identifiant de fichier ouvert. La galerie peut désormais utiliser cet identifiant pour demander les données.",
    tip: "Si l’accès est refusé, l’application reçoit une erreur. Le simple fait de connaître le nom de la photo ne donne aucun droit sur elle.",
    caption: "Demande d’ouverture à l’aller, autorisation ou erreur au retour.",
    focus: ["app", "os"],
    route: [
      ["app", "os", "Ouverture"],
      ["os", "app", "Identifiant"],
    ],
    view: [74, 0, 492, 362],
  },
  {
    name: "La lecture",
    title: "Du stockage à la mémoire vive",
    body: "Le fichier est ouvert, mais la galerie n’a pas encore reçu son contenu. Elle demande maintenant une lecture. Supposons que les données ne soient pas déjà en mémoire.",
    detail:
      "Le noyau demande au pilote de lancer la lecture. Le contrôleur transfère les données du stockage vers la mémoire vive, aussi appelée RAM. Le système les rend ensuite accessibles à la galerie dans son espace mémoire.",
    tip: "Le stockage garde l’original quand tu éteins l’appareil. La RAM accueille une copie temporaire pour travailler rapidement.",
    caption: "Le système lance la lecture. Les données arrivent en RAM.",
    focus: ["os", "disk", "ram"],
    route: [
      ["os", "disk", "Lecture"],
      ["disk", "ram", "Données JPEG"],
    ],
    view: [125, 107, 495, 363],
  },
  {
    name: "Le processeur",
    title: "Comment continuer à jouer la musique ?",
    body: "La photo est un fichier JPEG compressé. Pour produire les pixels de l’image, la galerie doit exécuter un programme de décodage. Dans notre exemple, c’est le processeur, ou CPU, qui effectue ces calculs.",
    detail:
      "Sur un seul cœur, le système peut alterner entre le décodage et le lecteur audio. Son ordonnanceur choisit quel programme avance à chaque instant. Les changements sont assez rapides pour que tu voies la photo apparaître sans interruption de la musique.",
    tip: "La mémoire contient les données et les instructions. Le processeur exécute les instructions qui transforment ces données.",
    caption:
      "Le noyau donne du temps au processeur pour traiter les données en RAM.",
    focus: ["os", "cpu", "ram"],
    route: [
      ["os", "cpu", "Temps CPU"],
      ["cpu", "ram", "Adresse"],
      ["ram", "cpu", "Données JPEG"],
    ],
    view: [18, 12, 604, 444],
  },
  {
    name: "Le résultat",
    revealPhoto: true,
    title: "La photo apparaît à l’écran",
    body: "La galerie dispose maintenant des pixels en mémoire. Elle demande au système graphique de les afficher dans sa fenêtre. Celui-ci assemble l’image avec les autres éléments visibles, comme la barre d’état.",
    detail:
      "Le matériel graphique envoie l’image finale à l’écran. Quand tu fermes la galerie, le système peut récupérer sa mémoire. Le fichier sur le support de stockage, lui, reste intact.",
    tip: "Ouvrir une image, la modifier en mémoire et enregistrer les modifications sont trois opérations distinctes.",
    caption:
      "Retour à la galerie après la lecture et le traitement de la photo.",
    focus: all,
    route: [
      ["disk", "ram", "Données JPEG"],
      ["ram", "cpu", "Octets JPEG"],
      ["cpu", "os", "Pixels"],
      ["os", "app", "Image prête"],
    ],
  },
  {
    name: "À toi",
    title: "Que reste-t-il après l’arrêt ?",
    body: "Tu ouvres vacances.jpg, tu la recadres, puis tu éteins l’ordinateur sans enregistrer. L’application n’a ni sauvegarde automatique ni mécanisme de récupération.",
    detail: "Au redémarrage, quelle version retrouves-tu dans le fichier ?",
    tip: "",
    caption: "Repère le composant qui conserve le fichier hors tension.",
    focus: ["ram", "disk", "app"],
    route: [],
    quiz: answers.map(([label, feedback], index) => ({ label, feedback, correct: index === 1 })),
  },
];

export const introductionChapter = {
  slug: "introduction",
  position: 0,
  title: "Introduction",
  objective: "Comprendre comment le système coordonne l’application et le matériel.",
  content: [scenes[0].body, scenes[0].detail],
  example: scenes[0].tip,
};

export const introductionLesson = {
  chapter: introductionChapter.position,
  slug: "role-du-systeme",
  title: "Qu’est-ce qu’un système d’exploitation ?",
  intro: "Que se passe-t-il lorsque tu ouvres une photo en écoutant de la musique ?",
  diagram: "computer",
  labels: ["Application", "Système", "Processeur", "Mémoire vive", "Stockage"],
  objectives: [
    "Distinguer l’application, le noyau et le matériel",
    "Suivre l’ouverture et la lecture de la photo",
    "Distinguer mémoire vive et stockage",
  ],
  minutes: scenes.length + 1,
  steps: scenes.map(({ title, body, tip }, i) => ({
    position: i + 1,
    title,
    body,
    note: tip,
    headers: [],
    rows: [],
    objective: [0, 0, 1, 1, 1, 2, 2][i],
  })),
};

export const introductionPresentations = scenes.map(
  ({ name, detail, caption, focus, route, view, revealPhoto, quiz }) => ({
    name, detail, caption, focus, route, view, revealPhoto, quiz,
  }),
);
