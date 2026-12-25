const sequence = [
  [
    "Les pièces",
    0,
    "Les pièces d’un ordinateur",
    "Tu appuies sur une touche dans ton éditeur. Le clavier transmet l’événement, le processeur exécute le programme et l’écran affiche la lettre. La mémoire vive (RAM) garde le texte en cours de modification.",
    "La carte mère relie ces composants. Le stockage conserve les fichiers même hors tension, tandis que l’interface réseau permet de les envoyer à une autre machine.",
    "Afficher une lettre ne suffit pas à l’enregistrer. Si le courant se coupe, une modification qui existe seulement en RAM est perdue.",
  ],
  [
    "Le bus",
    1,
    "Comment les données circulent",
    "Le processeur veut lire la valeur 42 en mémoire. Il indique une adresse pour désigner l’emplacement et un signal de contrôle pour préciser qu’il s’agit d’une lecture.",
    "La mémoire renvoie la valeur sur les lignes de données. Le bus représente ici l’ensemble de ces voies de communication.",
    "Le schéma regroupe les liaisons pour suivre un échange. Une carte moderne peut utiliser plusieurs bus et des liaisons spécialisées.",
  ],
  [
    "Contrôleurs",
    2,
    "Qui pilote les périphériques ?",
    "Le noyau utilise un pilote logiciel pour donner une commande à un contrôleur matériel. Ici, le contrôleur de stockage reçoit une demande de lecture du bloc 42.",
    "Le contrôleur organise le transfert vers la RAM. Pendant ce temps, le CPU peut poursuivre un autre calcul. Une interruption lui signale ensuite que le transfert est terminé.",
    "Le contrôleur USB reçoit aussi les touches du clavier. La carte réseau traite les paquets qui arrivent du réseau.",
  ],
  [
    "Hiérarchie",
    3,
    "Pourquoi plusieurs mémoires ?",
    "Les registres du CPU contiennent les valeurs du calcul en cours. Le cache garde des copies de données récentes. La RAM accueille les programmes et les documents ouverts.",
    "Plus bas dans la pyramide, le SSD et le disque dur offrent davantage de capacité à moindre coût par octet. Ils conservent les données hors tension, mais leur accès prend davantage de temps.",
    "Les durées sont des ordres de grandeur indicatifs. L’animation ralentit les échanges pour les rendre visibles.",
  ],
  [
    "Le cache",
    3,
    "Pourquoi le cache fonctionne",
    "Un programme réutilise souvent la même valeur ou des données voisines. C’est la localité. Lorsque le CPU demande x, le cache vérifie s’il possède déjà la ligne qui contient cette valeur.",
    "Au premier accès, x manque dans le cache. La ligne vient de la RAM. À la seconde demande, elle est encore présente et le cache répond sans nouvel accès à la RAM.",
    "Un échec du cache CPU ne signifie pas que le programme doit relire le disque.",
  ],
  [
    "Multicœur",
    4,
    "Quatre cœurs sur une puce",
    "Le capot du processeur se soulève. Sous sa surface, quatre cœurs peuvent exécuter des threads différents en parallèle. Chaque cœur possède ses propres registres.",
    "Dans ce modèle, les caches L1 et L2 sont privés et le cache L3 est partagé. Un cœur qui ne trouve pas une donnée près de lui peut la retrouver dans ce cache commun.",
    "Quatre cœurs ne divisent pas toujours le temps de calcul par quatre. Certaines opérations attendent le résultat des précédentes.",
  ],
  [
    "Bilan",
    4,
    "De la touche au fichier",
    "Le contrôleur USB reçoit une touche. Le CPU exécute le code de l’éditeur, qui modifie le document en RAM et demande son affichage.",
    "Lors de l’enregistrement, le système transmet les données au contrôleur de stockage. Une fois l’écriture durable terminée, le document peut survivre à une coupure de courant.",
    "Où retrouver le document enregistré après une extinction complète ?",
  ],
];
export const computerLesson = {
  chapter: 1,
  slug: "ordinateur",
  title: "L’intérieur de l’ordinateur",
  intro:
    "Suis une touche du clavier jusqu’à l’écran, puis observe les échanges entre le processeur, la mémoire et le stockage.",
  diagram: "motherboard",
  minutes: 8,
  labels: ["CPU", "RAM", "Bus", "Contrôleurs", "Stockage", "Cache"],
  objectives: [
    "Identifier les composants de la machine",
    "Suivre une lecture sur le bus",
    "Distinguer pilote et contrôleur",
    "Comprendre la hiérarchie mémoire et le cache",
    "Explorer un processeur multicœur",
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
                label: "Sur le SSD",
                correct: true,
                feedback:
                  "Exact. Le SSD conserve le fichier enregistré sans alimentation.",
              },
              {
                label: "Dans un registre",
                correct: false,
                feedback:
                  "Un registre ne garde que des valeurs de travail et perd son contenu hors tension.",
              },
            ],
          }
        : {}),
    },
  })),
};
