import { modesLesson } from "./modes-lesson.mjs";
import { bootLesson } from "./boot-lesson.mjs";
import { interruptionsLesson } from "./interruptions-lesson.mjs";
import {computerLesson} from "./computer-lesson.mjs";
import { systemLesson } from "./system-lesson.mjs";
// Each observation binds a component and its visible state to a teaching point.
export const content = [];
function lesson(
  chapter,
  slug,
  title,
  intro,
  observations,
  question,
  solution,
  distractor,
  reason,
) {
  const nodes = observations.map(([kind, label, value, goal, body]) => ({
    kind,
    label,
    value,
    goal,
    body,
  }));
  const objectives = nodes.map((n) => n.goal);
  const quiz = [
    { label: solution, correct: true, feedback: "Exact. " + reason },
    { label: distractor, correct: false, feedback: "Essaie encore. " + reason },
  ];
  if (slug.charCodeAt(slug.length - 1) % 2) quiz.reverse();
  const steps = [...nodes, { goal: "À toi de jouer", body: question }].map(
    (node, i) => ({
      position: i + 1,
      title: node.goal,
      body: node.body,
      note: "",
      headers: ["Élément", "Observation"],
      rows: nodes.map((n) => [n.label, n.value]),
      objective: Math.min(i, 2),
      presentation: {
        name: ["Départ", "Mécanisme", "Résultat", "Quiz"][i],
        nodes,
        focus: i,
        ...(i === 3 ? { quiz } : {}),
      },
    }),
  );
  content.push({
    chapter,
    slug,
    title,
    intro,
    diagram: "isometric",
    labels: nodes.map((n) => n.label),
    objectives,
    steps,
    minutes: 5,
  });
}

content.push(systemLesson);

content.push(computerLesson);

content.push(interruptionsLesson);

content.push(bootLesson);

content.push(modesLesson);

lesson(
  1,
  "appels-systeme",
  "Appels système",
  "Un éditeur demande 100 octets. Pourquoi peut-il en recevoir seulement 40 ?",
  [
    [
      "app",
      "Éditeur",
      "read(3, …, 100)",
      "Formuler l’appel",
      "Le descripteur 3 désigne un fichier déjà ouvert. L’éditeur fournit un tampon et une taille maximale. La bibliothèque prépare les arguments puis déclenche l’entrée dans le noyau.",
    ],
    [
      "kernel",
      "Noyau",
      "40 octets restants",
      "Vérifier la demande",
      "Le noyau vérifie le descripteur, son mode d’ouverture et la zone de destination. Ici, il ne reste que 40 octets entre la position courante et la fin du fichier.",
    ],
    [
      "ram",
      "Tampon",
      "Retour = 40",
      "Interpréter le retour",
      "Le noyau copie 40 octets et avance la position d’autant. L’éditeur doit traiter seulement les octets reçus. Sur ce fichier inchangé, la prochaine lecture de 100 octets renverra zéro.",
    ],
  ],
  "Combien d’octets l’éditeur doit-il exploiter après ce premier appel ?",
  "40",
  "100",
  "Le retour de read indique la quantité réellement lue.",
);

lesson(
  1,
  "services",
  "Services du système",
  "Tu imprimes un dossier puis fermes l’éditeur. Qui poursuit le travail ?",
  [
    [
      "app",
      "Éditeur",
      "Dossier.pdf",
      "Déléguer une tâche",
      "L’éditeur confie le document et les options à un service d’impression. Ce programme en arrière-plan répond aux demandes de plusieurs applications.",
    ],
    [
      "queue",
      "Spouleur",
      "Travail nº 8",
      "Conserver une requête",
      "Le service conserve une copie du document dans sa file. Une fois le dépôt confirmé, l’éditeur peut quitter. Si l’imprimante manque de papier, le travail reste en attente.",
    ],
    [
      "kernel",
      "Pilote",
      "Envoi USB",
      "Séparer les responsabilités",
      "Le service choisit le travail et prépare les données. Pour une imprimante USB, il passe par les interfaces du noyau et le pilote du contrôleur pour effectuer le transfert.",
    ],
  ],
  "Quel composant garde le document en attente ?",
  "Le spouleur",
  "La fenêtre de l’éditeur",
  "Le service possède sa propre file de travaux.",
);

lesson(
  1,
  "architecture",
  "Architecture du noyau",
  "Où placer un pilote pour limiter les conséquences d’une panne ?",
  [
    [
      "kernel",
      "Monolithique",
      "Pilote intégré",
      "Repérer le code privilégié",
      "Dans un noyau monolithique, les pilotes et les systèmes de fichiers peuvent communiquer par appels directs dans le même espace privilégié. Une erreur de pilote peut alors toucher tout le noyau.",
    ],
    [
      "stack",
      "Modules",
      "Chargement à chaud",
      "Distinguer module et isolation",
      "Linux peut charger un pilote sous forme de module après le démarrage. Ce découpage facilite son remplacement, mais le module chargé s’exécute toujours avec les privilèges du noyau.",
    ],
    [
      "process",
      "Micronoyau",
      "Serveur isolé",
      "Comparer les frontières",
      "Un micronoyau peut confier un pilote à un serveur utilisateur isolé. Les demandes passent par messages. Cette séparation facilite la reprise d’un serveur défaillant au prix d’échanges supplémentaires.",
    ],
  ],
  "Un module Linux chargé dans le noyau est-il isolé comme un processus utilisateur ?",
  "Non",
  "Oui",
  "Le chargement dynamique ne crée aucune frontière de privilèges.",
);

lesson(
  2,
  "processus",
  "Qu’est-ce qu’un processus ?",
  "Tu lances deux fois le même outil de calcul. Qu’est-ce qui les distingue ?",
  [
    [
      "file",
      "Programme",
      "calcul.bin",
      "Identifier le programme",
      "Sur le disque, le fichier exécutable contient des instructions et des données initiales. Ce fichier existe même quand aucune tâche ne l’exécute.",
    ],
    [
      "process",
      "Instances",
      "PID 41 et 42",
      "Donner une identité à chaque exécution",
      "Un processus est une instance en cours de vie avec ses ressources. Le noyau attribue ici deux identifiants distincts. Chaque instance peut avancer ou s’arrêter indépendamment.",
    ],
    [
      "ram",
      "Espaces privés",
      "x = 3 ou x = 7",
      "Isoler les variables",
      "Chaque processus possède son propre espace d’adressage. La variable x peut avoir la même adresse virtuelle dans les deux instances tout en désignant deux emplacements physiques différents.",
    ],
  ],
  "Si le PID 41 modifie son x privé, que vaut celui du PID 42 initialisé à 7 ?",
  "7",
  "3",
  "Les deux emplacements privés sont indépendants.",
);

lesson(
  2,
  "etats",
  "États des processus et PCB",
  "Un programme attend une réponse réseau. Comment le noyau garde-t-il sa trace ?",
  [
    [
      "queue",
      "Prêts",
      "P1 attend le CPU",
      "Repérer une tâche prête",
      "P1 possède tout ce dont il a besoin pour avancer, sauf un cœur disponible. Quand l’ordonnanceur le sélectionne, P1 passe de prêt à en exécution.",
    ],
    [
      "table",
      "PCB de P1",
      "État bloqué",
      "Lire le bloc de contrôle",
      "Une lecture sans données disponibles bloque P1. Le noyau conserve son identité, son état et les références à ses ressources dans un bloc de contrôle de processus, ou PCB. Le contexte sauvegardé permettra la reprise.",
    ],
    [
      "cpu",
      "Processeur",
      "P2 en cours",
      "Suivre le réveil",
      "P2 utilise le processeur pendant l’attente. À l’arrivée de la réponse, le noyau replace P1 dans la file des prêts. Son PCB existe tout au long de ces transitions.",
    ],
  ],
  "Quel état décrit P1 avant l’arrivée des données attendues ?",
  "Bloqué",
  "Prêt",
  "Même avec un cœur libre, P1 doit encore attendre la réponse.",
);

lesson(
  2,
  "contexte",
  "Changement de contexte",
  "Un seul cœur alterne entre deux calculs sans mélanger leurs résultats.",
  [
    [
      "cpu",
      "Tâche A",
      "Registre = 17",
      "Interrompre A",
      "À la fin de sa tranche de temps, A détient 17 dans un registre. Une interruption de minuterie permet au noyau de reprendre le contrôle et de choisir B.",
    ],
    [
      "stack",
      "Contexte A",
      "17 sauvegardé",
      "Préserver la reprise",
      "Le noyau sauvegarde notamment les registres, le pointeur de pile et l’adresse de reprise. Il n’a pas besoin de recopier toutes les pages de A pour changer de tâche.",
    ],
    [
      "cpu",
      "Tâche B",
      "Registre = 92",
      "Restaurer B",
      "Le noyau rétablit le contexte de B, dont le registre valait 92. Il change aussi d’espace mémoire si nécessaire. Ce temps de commutation réduit celui disponible pour les calculs.",
    ],
  ],
  "Quelle valeur A retrouvera-t-elle dans son registre ?",
  "17",
  "92",
  "La restauration recharge la valeur propre à A.",
);

lesson(
  2,
  "creation",
  "Créer et terminer des processus",
  "Suis une commande lancée depuis un terminal Unix.",
  [
    [
      "app",
      "Shell",
      "fork()",
      "Créer un enfant",
      "Le shell appelle fork. L’enfant reçoit zéro comme valeur de retour, le parent reçoit le PID de l’enfant. Ces deux résultats permettent au même code de choisir deux chemins.",
    ],
    [
      "process",
      "Enfant",
      "exec → ls",
      "Remplacer le programme",
      "L’enfant utilise exec pour remplacer son programme par ls. Son PID reste identique. Si le remplacement réussit, l’ancien programme ne reprend jamais après exec.",
    ],
    [
      "table",
      "Parent",
      "wait → statut 0",
      "Récupérer la fin",
      "À la sortie de ls, le noyau conserve son statut jusqu’à la collecte par le parent avec wait. Entre les deux, l’enfant terminé est dit zombie. Le zéro indique ici un succès.",
    ],
  ],
  "Quel appel change le programme sans changer le PID ?",
  "exec",
  "fork",
  "fork crée un enfant distinct tandis qu’exec remplace son programme.",
);

lesson(
  2,
  "communication",
  "Communication entre processus",
  "Comment transmettre les lignes d’un journal à un filtre ?",
  [
    [
      "app",
      "Producteur",
      "12 lignes",
      "Choisir un canal",
      "Le shell relie la sortie du premier programme à l’entrée du filtre avec un tube. Le producteur écrit des octets sans connaître le fonctionnement du lecteur.",
    ],
    [
      "queue",
      "Tube",
      "Tampon plein",
      "Expliquer la régulation",
      "Le tube possède une capacité limitée. En mode bloquant, si le tampon est plein, le producteur doit attendre que le filtre consomme des octets. Les frontières de lignes sont à reconstruire à la lecture.",
    ],
    [
      "ram",
      "Mémoire partagée",
      "Zone commune",
      "Comparer avec le partage direct",
      "Pour un flux volumineux, deux processus peuvent aussi mapper une même zone mémoire. Ils doivent alors coordonner eux-mêmes la publication et la lecture des données, par exemple avec des sémaphores.",
    ],
  ],
  "Que se passe-t-il si le lecteur ralentit et que le tube bloquant est plein ?",
  "L’écriture attend",
  "Le tube écrase la première ligne",
  "Le lecteur doit libérer de la place.",
);

lesson(
  2,
  "threads",
  "Threads ou processus",
  "Ton éditeur corrige l’orthographe pendant que tu écris. Quelles données peut-il partager ?",
  [
    [
      "process",
      "Processus",
      "Un document",
      "Définir le périmètre",
      "Le processus de l’éditeur détient l’espace mémoire et les fichiers ouverts. Un autre processus devrait passer par un mécanisme explicite pour consulter le document en mémoire.",
    ],
    [
      "stack",
      "Threads",
      "Deux piles",
      "Séparer les exécutions",
      "Un thread est un fil d’exécution. Le correcteur et l’interface ont chacun leur pile d’appels et leurs registres. Ils peuvent donc se trouver dans deux fonctions différentes.",
    ],
    [
      "ram",
      "Tas partagé",
      "Texte commun",
      "Protéger les données communes",
      "Les deux threads voient le document dans le même tas. Si le correcteur parcourt un paragraphe pendant sa modification, un verrou ou une copie stable évite une lecture incohérente.",
    ],
  ],
  "Quelle ressource est propre à chaque thread ?",
  "Sa pile d’appels",
  "Le tas du processus",
  "Chaque thread doit retrouver ses propres appels imbriqués.",
);

lesson(
  2,
  "threads-noyau",
  "Threads utilisateur et noyau",
  "Trois tâches logiques peuvent-elles travailler sur trois cœurs ?",
  [
    [
      "queue",
      "Bibliothèque",
      "3 tâches",
      "Identifier le planificateur utilisateur",
      "Une bibliothèque peut alterner entre plusieurs tâches en sauvegardant elle-même leurs contextes. Le noyau ne voit que les threads qui les exécutent.",
    ],
    [
      "cpu",
      "Plusieurs vers un",
      "1 thread noyau",
      "Trouver la limite",
      "Si les trois tâches reposent sur un unique thread noyau, une seule s’exécute à la fois. Un appel bloquant de ce thread peut suspendre toutes les tâches de la bibliothèque.",
    ],
    [
      "cores",
      "Plusieurs vers N",
      "2 threads noyau",
      "Évaluer le parallélisme",
      "Avec deux threads noyau et deux cœurs disponibles, la bibliothèque peut faire avancer deux tâches en parallèle. Dans le modèle un pour un, chaque thread utilisateur dispose de son propre thread noyau.",
    ],
  ],
  "Combien de tâches peuvent réellement calculer en parallèle avec deux threads noyau sur quatre cœurs ?",
  "Deux au maximum",
  "Quatre",
  "Chaque calcul actif nécessite un thread disponible.",
);

lesson(
  2,
  "pools",
  "Multicœur et pools de threads",
  "Un serveur reçoit six images à redimensionner sur deux cœurs.",
  [
    [
      "queue",
      "Travaux",
      "6 images",
      "Mettre les tâches en attente",
      "Le serveur place une tâche par image dans une file. Un pool maintient des threads déjà créés pour éviter le coût de création à chaque requête.",
    ],
    [
      "cores",
      "Pool",
      "2 travailleurs",
      "Distribuer le travail",
      "Deux threads retirent chacun une image sous protection de la file, puis calculent hors du verrou. Avec deux cœurs disponibles, ces deux calculs peuvent avancer simultanément.",
    ],
    [
      "cpu",
      "Fin du lot",
      "3 vagues",
      "Estimer la durée",
      "Si chaque image exige une seconde de CPU et que les coûts annexes sont nuls, trois vagues suffisent. Ajouter quatre threads ne crée pas de cœurs supplémentaires.",
    ],
  ],
  "Après le retrait des deux premières images, combien attendent encore dans la file ?",
  "Quatre",
  "Six",
  "Deux des six tâches ont déjà quitté la file.",
);

lesson(
  3,
  "bases",
  "Bases de l’ordonnancement",
  "Une tâche arrive à 2 ms, démarre à 5 ms et finit à 12 ms. Quelle durée ressent l’utilisateur ?",
  [
    [
      "queue",
      "Arrivée",
      "t = 2 ms",
      "Définir le choix",
      "Quand plusieurs tâches sont prêtes, l’ordonnanceur en choisit une pour le cœur libre. Ici, A rejoint la file à 2 ms pendant que B termine sa tranche.",
    ],
    [
      "cpu",
      "Premier passage",
      "t = 5 ms",
      "Mesurer la réponse",
      "Le temps de première réponse mesure ici le délai avant le premier passage sur le CPU. Pour A, il vaut 5 − 2 = 3 ms. Une politique interactive cherche à réduire ce délai.",
    ],
    [
      "timeline",
      "Fin",
      "t = 12 ms",
      "Calculer le séjour",
      "Le séjour couvre tout l’intervalle entre arrivée et fin, soit 12 − 2 = 10 ms. Il inclut le calcul, les attentes en file et les éventuels blocages pour des entrées-sorties.",
    ],
  ],
  "Si A termine à 14 ms avec la même arrivée, quel est son séjour ?",
  "12 ms",
  "9 ms",
  "Le séjour se calcule depuis l’arrivée à 2 ms.",
);

lesson(
  3,
  "fcfs-sjf-srtf",
  "FCFS, SJF et SRTF",
  "A et B arrivent à 0 avec 8 et 4 ms de calcul. C arrive à 1 ms pour 1 ms. A est inscrit en premier.",
  [
    [
      "timeline",
      "FCFS",
      "A8 B4 C1",
      "Respecter l’arrivée",
      "Premier arrivé, premier servi (FCFS) exécute A jusqu’à 8, puis B jusqu’à 12 et C jusqu’à 13. C attend 11 ms pour un calcul d’une seule milliseconde.",
    ],
    [
      "timeline",
      "SJF",
      "B4 C1 A8",
      "Choisir le plus court",
      "SJF non préemptif choisit la plus courte durée estimée parmi les tâches présentes. B démarre avant A. Quand C arrive, B garde le cœur jusqu’à 4. C finit à 5.",
    ],
    [
      "timeline",
      "SRTF",
      "B1 C1 B3 A8",
      "Comparer les durées restantes",
      "SRTF autorise la préemption. À 1 ms, il reste 3 ms à B et C en demande 1. C interrompt B et termine à 2. B reprend ensuite avant A. Ces calculs négligent le coût des commutations.",
    ],
  ],
  "À quel instant C termine-t-elle avec SJF sans préemption ?",
  "5 ms",
  "2 ms",
  "C attend la fin de B à 4 ms puis calcule pendant 1 ms.",
);

lesson(
  3,
  "tourniquet",
  "Tourniquet et priorité",
  "A demande 5 ms et B demande 3 ms. Toutes deux attendent dès le départ.",
  [
    [
      "queue",
      "File initiale",
      "A puis B",
      "Fixer le quantum",
      "Le tourniquet donne au plus un quantum par passage. Avec 2 ms, A calcule de 0 à 2 puis rejoint la fin de la file avec 3 ms restantes.",
    ],
    [
      "timeline",
      "Tourniquet",
      "A2 B2 A2 B1 A1",
      "Dérouler les passages",
      "B s’exécute de 2 à 4. A revient jusqu’à 6, B finit à 7 et A à 8. Un quantum très court accélère le premier passage mais multiplie les commutations.",
    ],
    [
      "queue",
      "Priorités",
      "B avant A",
      "Éviter la famine",
      "Avec une priorité supérieure, B pourrait passer avant A. Si des tâches prioritaires arrivent sans cesse, A risque une attente indéfinie. Le vieillissement augmente progressivement la priorité des tâches qui attendent.",
    ],
  ],
  "À quel instant B commence-t-elle avec le tourniquet proposé ?",
  "2 ms",
  "5 ms",
  "A doit céder le cœur à la fin du premier quantum.",
);

lesson(
  3,
  "files-multiniveaux",
  "Files multiniveaux à rétroaction",
  "Sans connaître la durée d’un calcul, comment favoriser une interface réactive ?",
  [
    [
      "queue",
      "Niveau haut",
      "Quantum 2 ms",
      "Observer une nouvelle tâche",
      "Dans cet exemple de MLFQ, chaque tâche commence en haut. La file prête la plus prioritaire passe en premier. L’interface consomme 1 ms puis attend une touche.",
    ],
    [
      "queue",
      "Niveau bas",
      "Quantum 8 ms",
      "Adapter la priorité",
      "Un encodeur épuise ses 2 ms de budget au niveau haut. Il descend dans une file à quantum plus long. Lorsque l’interface se réveille en haut, elle peut le préempter.",
    ],
    [
      "timeline",
      "Remontée",
      "Toutes les 50 ms",
      "Limiter l’attente",
      "Une remontée périodique replace les tâches en haut pour donner une chance aux calculs longs. Cumuler le temps consommé entre plusieurs passages empêche une tâche de conserver sa priorité en cédant juste avant la limite.",
    ],
  ],
  "Où va l’encodeur après avoir épuisé son budget initial ?",
  "Dans la file basse",
  "Dans la liste des tâches bloquées",
  "Il reste prêt et change seulement de priorité.",
);

lesson(
  3,
  "multicoeur",
  "Ordonnancement multicœur et temps réel",
  "Une tâche audio doit finir toutes les 10 ms sur une machine à deux cœurs.",
  [
    [
      "cores",
      "Répartition",
      "C0 chargé, C1 libre",
      "Équilibrer les cœurs",
      "Déplacer une tâche prête vers C1 peut réduire son attente. La migration a un coût si ses données se trouvent encore dans les caches de C0. L’affinité favorise la réutilisation de ces caches.",
    ],
    [
      "timeline",
      "Audio",
      "3 ms sur 10 ms",
      "Mesurer la contrainte",
      "Une tâche périodique qui exige au pire 3 ms toutes les 10 ms utilise 30 % d’un cœur. En temps réel strict, chaque échéance doit être respectée, même dans le pire cas.",
    ],
    [
      "queue",
      "EDF",
      "8 ms avant 10 ms",
      "Classer par échéance",
      "Sur un cœur, EDF choisit la tâche prête dont l’échéance absolue est la plus proche. Une tâche attendue à 8 ms passe avant celle attendue à 10 ms. Il faut aussi vérifier les coûts et les blocages pour garantir les délais.",
    ],
  ],
  "Une moyenne de 3 ms garantit-elle à elle seule toutes les échéances ?",
  "Non",
  "Oui",
  "Une moyenne peut masquer un dépassement ponctuel.",
);

lesson(
  4,
  "competition",
  "Situations de compétition",
  "Deux guichets enregistrent chacun une vente. Pourquoi le compteur ne passe-t-il que de 7 à 8 ?",
  [
    [
      "ram",
      "Compteur",
      "Valeur 7",
      "Décomposer une mise à jour",
      "Dans ce modèle, ajouter une unité demande trois opérations distinctes. Le thread A lit 7, calcule 8 et doit encore écrire son résultat.",
    ],
    [
      "cores",
      "Guichets",
      "A lit 7, B lit 7",
      "Construire un entrelacement",
      "Avant l’écriture de A, B lit aussi 7. Chacun calcule 8 dans son propre registre. Ce scénario peut se produire même sur un seul cœur si une commutation sépare lecture et écriture.",
    ],
    [
      "table",
      "Résultat",
      "8 au lieu de 9",
      "Repérer la mise à jour perdue",
      "A écrit 8 puis B écrit 8 au même endroit. Le résultat dépend de l’ordre des opérations. Il faut protéger l’ensemble lecture, calcul et écriture ou employer un incrément atomique.",
    ],
  ],
  "Si B lit après l’écriture de A, quelle valeur finale obtient-on ?",
  "9",
  "8",
  "B voit 8 et lui ajoute une unité.",
);

lesson(
  4,
  "mutex",
  "Verrous et instructions atomiques",
  "Deux threads tentent de retirer le dernier billet disponible.",
  [
    [
      "cpu",
      "Instruction",
      "CAS 0 → 1",
      "Comprendre l’atomicité",
      "Comparer et échanger (CAS) teste une valeur et la remplace en une opération indivisible. Si le verrou vaut zéro, A le passe à un. B ne peut plus réussir le même test tant que le verrou reste pris.",
    ],
    [
      "lock",
      "Mutex",
      "A propriétaire",
      "Délimiter la section critique",
      "A vérifie la disponibilité puis réserve le billet sous le même verrou. B attend. Un verrou tournant teste à nouveau le verrou en utilisant du CPU, tandis qu’un mutex peut endormir le demandeur.",
    ],
    [
      "queue",
      "Libération",
      "B reprend",
      "Revérifier la ressource",
      "A libère le verrou. Quand B l’acquiert, il constate que le stock est nul. Protéger uniquement la décrémentation aurait laissé les deux vérifications se faire sur un stock ancien.",
    ],
  ],
  "Quelle opération doit rester avec la réservation sous le verrou ?",
  "La vérification du stock",
  "L’envoi du reçu après la vente",
  "Le stock peut changer entre une vérification isolée et la réservation.",
);

lesson(
  4,
  "semaphores",
  "Sémaphores",
  "Trois clients veulent utiliser deux connexions disponibles.",
  [
    [
      "table",
      "Permis",
      "2 disponibles",
      "Initialiser le compteur",
      "Un sémaphore compteur représente ici deux autorisations. L’opération d’acquisition prend atomiquement un permis disponible. A et B peuvent donc entrer ensemble.",
    ],
    [
      "queue",
      "Attente",
      "C suspendu",
      "Bloquer à capacité atteinte",
      "Les deux permis sont utilisés. Une acquisition bloquante par C doit attendre. Une simple lecture du compteur suivie d’une décrémentation indépendante ne suffirait pas à garantir cette limite.",
    ],
    [
      "lock",
      "Retour",
      "C admis",
      "Restituer exactement un permis",
      "A rend sa connexion puis signale le sémaphore. C peut prendre la place libérée. Oublier le signal réduirait la capacité utile et un signal en trop pourrait admettre trop de clients.",
    ],
  ],
  "Combien de clients peuvent utiliser les connexions en même temps ?",
  "Deux",
  "Trois",
  "Il existe deux permis pour trois demandes.",
);

lesson(
  4,
  "moniteurs",
  "Moniteurs et variables de condition",
  "Un consommateur attend une donnée dans une file vide. Comment le producteur peut-il entrer ?",
  [
    [
      "lock",
      "Moniteur",
      "File vide",
      "Encapsuler l’état",
      "Le moniteur regroupe la file et ses opérations sous exclusion mutuelle. Le consommateur prend le verrou et vérifie si la file contient un élément.",
    ],
    [
      "queue",
      "Condition",
      "wait()",
      "Libérer pendant l’attente",
      "Tant que la file est vide, wait inscrit le consommateur en attente et relâche le verrou de façon atomique. Le producteur peut entrer, déposer un objet et signaler la condition.",
    ],
    [
      "process",
      "Reprise",
      "Test répété",
      "Retester après le réveil",
      "Le consommateur reprend le verrou avant de continuer. Un concurrent a pu retirer l’objet entre le signal et la reprise. Une boucle vérifie donc à nouveau la présence d’une donnée.",
    ],
  ],
  "Pourquoi employer une boucle autour de wait ?",
  "La file peut être vide au réveil",
  "Le signal réserve toujours un objet",
  "Le signal indique qu’un changement a eu lieu sans réserver la donnée.",
);

lesson(
  4,
  "synchronisation",
  "Problèmes classiques de synchronisation",
  "Quelle règle de partage choisir pour une file, un document ou des fourchettes ?",
  [
    [
      "queue",
      "Tampon borné",
      "3 places libres",
      "Coordonner producteur et consommateur",
      "Dans une file de trois places, le producteur attend une place libre et le consommateur attend un objet. Deux compteurs suivent ces quantités. Un mutex protège les indices pendant chaque modification.",
    ],
    [
      "file",
      "Document",
      "2 lecteurs",
      "Distinguer lecture et écriture",
      "Deux lecteurs peuvent consulter le même document stable. Un rédacteur doit accéder seul au contenu. Une politique qui admet sans cesse de nouveaux lecteurs peut faire attendre le rédacteur indéfiniment.",
    ],
    [
      "lock",
      "Philosophes",
      "2 fourchettes",
      "Ordonner plusieurs prises",
      "Chaque philosophe a besoin de deux fourchettes voisines. Si chacun prend celle de gauche, tous peuvent attendre la droite. Numéroter les fourchettes et prendre toujours le plus petit numéro en premier brise ce cycle.",
    ],
  ],
  "Qui peut entrer pendant une lecture avec un verrou lecteurs-rédacteur classique en l’absence de rédacteur en attente ?",
  "Un autre lecteur",
  "Un rédacteur",
  "Les lectures sont compatibles entre elles.",
);

lesson(
  4,
  "interblocage",
  "Comment naissent les interblocages",
  "A détient le scanner et B détient l’imprimante. Chacun réclame l’autre appareil.",
  [
    [
      "lock",
      "Ressources",
      "Usage exclusif",
      "Identifier les contraintes",
      "Un seul processus peut utiliser chaque appareil à la fois. Le système ne peut pas lui reprendre l’appareil de force en cours de travail. On retrouve l’exclusion mutuelle et l’absence de préemption.",
    ],
    [
      "process",
      "Demandes",
      "A attend B",
      "Repérer la rétention",
      "A conserve le scanner pendant qu’il demande l’imprimante détenue par B. Il y a possession et attente simultanées. Une longue attente seule ne prouve pas encore un interblocage.",
    ],
    [
      "cycle",
      "Cycle",
      "A → B → A",
      "Fermer la chaîne d’attente",
      "B attend à son tour le scanner sans lâcher l’imprimante. L’attente circulaire complète les quatre conditions nécessaires. Ici, avec un exemplaire de chaque appareil et aucune autre issue, personne ne peut avancer.",
    ],
  ],
  "Si B termine et rend l’imprimante sans demander le scanner, reste-t-il un cycle ?",
  "Non",
  "Oui",
  "La dépendance de B envers A disparaît.",
);

lesson(
  4,
  "evitement",
  "Prévention et évitement",
  "Faut-il imposer une règle permanente ou étudier chaque nouvelle demande ?",
  [
    [
      "lock",
      "Prévention",
      "X avant Y",
      "Rompre une condition nécessaire",
      "Imposer à toutes les tâches d’acquérir X avant Y interdit un cycle entre ces deux verrous. Cette stratégie de prévention limite les ordres autorisés, même quand la machine est peu chargée.",
    ],
    [
      "table",
      "Banquier",
      "3 unités libres",
      "Simuler une attribution",
      "Pour l’évitement, chaque tâche annonce son besoin maximal. Sur cinq unités, A et B en détiennent une chacune. A peut encore demander deux unités et B trois. Avec trois libres, on peut satisfaire A.",
    ],
    [
      "queue",
      "Ordre sûr",
      "A puis B",
      "Trouver une suite de fins",
      "Après avoir reçu deux unités, A finit et rend ses trois unités. Il en reste alors quatre libres, assez pour B. Le banquier n’accepte une attribution que si un tel ordre reste possible après celle-ci.",
    ],
  ],
  "Un état non sûr est-il forcément déjà bloqué ?",
  "Non",
  "Oui",
  "La garantie de terminer disparaît, mais les demandes maximales peuvent ne jamais survenir.",
);

lesson(
  4,
  "reprise",
  "Détection et reprise",
  "Le système autorise les attentes. Comment réagir si elles forment une boucle durable ?",
  [
    [
      "cycle",
      "Attentes",
      "A → B → A",
      "Construire le graphe",
      "Avec un exemplaire par ressource, on dessine une flèche du demandeur vers le détenteur. Une boucle de demandes obligatoires révèle un interblocage.",
    ],
    [
      "table",
      "Diagnostic",
      "2 tâches bloquées",
      "Vérifier les exemplaires",
      "Avec plusieurs unités interchangeables, un cycle seul peut tromper. On cherche une tâche dont les demandes peuvent être satisfaites, on simule sa fin et on ajoute ses ressources aux disponibilités avant de recommencer.",
    ],
    [
      "process",
      "Reprise",
      "Annuler B",
      "Choisir une victime",
      "Si une transaction peut être annulée proprement, le système peut revenir à un point de reprise et libérer ses verrous. Le choix tient compte du travail perdu et des annulations déjà subies.",
    ],
  ],
  "Pourquoi éviter de toujours annuler la même transaction ?",
  "Elle risque de ne jamais finir",
  "Elle obtiendrait trop de mémoire",
  "Une reprise répétée peut provoquer la famine.",
);

lesson(
  5,
  "adressage",
  "Espaces d’adressage",
  "Comment deux applications utilisent-elles la même adresse sans écrire au même endroit ?",
  [
    [
      "process",
      "Processus A",
      "Adresse 0x1000",
      "Lire une adresse virtuelle",
      "Un programme manipule des adresses virtuelles pour son code, sa pile et son tas. La valeur 0x1000 prend son sens dans l’espace d’adressage du processus actif.",
    ],
    [
      "table",
      "MMU",
      "A → 5, B → 9",
      "Traduire selon le contexte",
      "L’unité de gestion mémoire, ou MMU, utilise les traductions du processus courant. La même page virtuelle peut viser le cadre physique 5 pour A et le cadre 9 pour B.",
    ],
    [
      "ram",
      "RAM",
      "Cadres distincts",
      "Distinguer isolation et partage",
      "Une écriture de A dans le cadre 5 laisse intact le cadre 9. Pour partager volontairement une zone, le système peut diriger deux pages virtuelles vers un même cadre avec des droits adaptés.",
    ],
  ],
  "Des adresses virtuelles identiques prouvent-elles un partage ?",
  "Non",
  "Oui",
  "Il faut comparer les traductions physiques.",
);

lesson(
  5,
  "fragmentation",
  "Allocation contiguë et fragmentation",
  "Deux trous de 3 et 5 Mo suffisent-ils à loger un bloc contigu de 6 Mo ?",
  [
    [
      "ram",
      "Mémoire",
      "3 + 5 Mo libres",
      "Chercher un intervalle",
      "Un allocateur contigu doit trouver une plage ininterrompue. Une zone occupée sépare les deux trous. Le premier ajustement s’arrête au premier trou suffisant et le meilleur ajustement cherche le plus petit trou suffisant.",
    ],
    [
      "table",
      "Demande",
      "6 Mo refusés",
      "Diagnostiquer la fragmentation externe",
      "Les 8 Mo libres dépassent la demande mais le plus grand trou mesure 5 Mo. Déplacer les allocations lorsque c’est possible permet de compacter les espaces libres, au prix de copies.",
    ],
    [
      "ram",
      "Bloc réservé",
      "2 Mo inutilisés",
      "Reconnaître la fragmentation interne",
      "Si l’allocateur fournit plutôt un bloc fixe de 8 Mo pour 6 Mo utiles, les 2 Mo perdus sont à l’intérieur du bloc attribué. Ils ne sont plus disponibles pour une autre demande.",
    ],
  ],
  "Comment nomme-t-on les trous libres dispersés entre allocations ?",
  "Fragmentation externe",
  "Fragmentation interne",
  "Les trous se situent hors des blocs réservés.",
);

lesson(
  5,
  "pagination",
  "Pagination",
  "Traduis l’adresse virtuelle 9 000 avec des pages de 4 096 octets.",
  [
    [
      "table",
      "Adresse",
      "Page 2 + 808",
      "Découper l’adresse",
      "Les pages virtuelles et les cadres physiques ont la même taille. Deux pages complètes occupent 8 192 octets. En numérotant depuis zéro, l’adresse 9 000 appartient donc à la page 2 au déplacement 808.",
    ],
    [
      "grid",
      "Table de pages",
      "P2 → C7",
      "Trouver le cadre",
      "L’entrée de la page 2 indique le cadre 7 et les permissions de la page. Les pages voisines peuvent être rangées dans des cadres éloignés, ce qui évite d’exiger une seule plage contiguë.",
    ],
    [
      "ram",
      "Adresse physique",
      "29 480",
      "Conserver le déplacement",
      "Le cadre 7 commence à 7 × 4 096 = 28 672. Ajoute les 808 octets du déplacement pour obtenir 29 480. Seule la partie qui désigne la page change pendant la traduction.",
    ],
  ],
  "Quelle adresse physique correspond à l’octet virtuel suivant ?",
  "29 481",
  "28 672",
  "Le déplacement passe de 808 à 809 dans le même cadre.",
);

lesson(
  5,
  "tlb",
  "Le TLB",
  "Deux lectures de la même page nécessitent-elles deux parcours de table ?",
  [
    [
      "cpu",
      "MMU",
      "Page 2",
      "Chercher une traduction",
      "Le TLB est un petit cache de traductions proche du processeur. La MMU recherche la page virtuelle dans le contexte courant et contrôle les permissions de l’accès.",
    ],
    [
      "table",
      "Table",
      "P2 → C7",
      "Résoudre un échec du TLB",
      "Si la traduction manque, le matériel ou le système parcourt la table. Ici la page est présente en RAM. L’entrée est ajoutée au TLB sans lecture du disque.",
    ],
    [
      "grid",
      "TLB",
      "Accès direct",
      "Réutiliser la traduction",
      "Pour une seconde adresse de la page 2, une entrée encore valide fournit le cadre 7 immédiatement. Le processeur doit ensuite accéder aux données elles-mêmes via ses caches ou la mémoire.",
    ],
  ],
  "Un échec du TLB impose-t-il toujours une lecture sur disque ?",
  "Non",
  "Oui",
  "Une traduction peut manquer au TLB alors que la page réside déjà en RAM.",
);

lesson(
  5,
  "tables",
  "Structures des tables de pages",
  "Pourquoi réserver une entrée pour chaque page si presque tout l’espace est vide ?",
  [
    [
      "table",
      "Table linéaire",
      "1 048 576 entrées",
      "Estimer la taille",
      "Avec 32 bits d’adresse et des pages de 4 Kio, 12 bits servent au déplacement. Les 20 bits restants désignent plus d’un million de pages. À 4 octets par entrée, la table linéaire occupe 4 Mio.",
    ],
    [
      "stack",
      "Deux niveaux",
      "10 + 10 + 12 bits",
      "Allouer à la demande",
      "Les dix premiers bits choisissent une entrée du répertoire. Les dix suivants choisissent une entrée de la sous-table. Une région virtuelle entièrement vide peut se passer de sous-table.",
    ],
    [
      "grid",
      "Table inversée",
      "1 entrée par cadre",
      "Comparer les coûts",
      "Une table inversée suit les cadres physiques et recherche le couple processus et page virtuelle, souvent par hachage. Sa taille dépend de la RAM. Retrouver une traduction et gérer les partages deviennent plus complexes.",
    ],
  ],
  "Combien d’entrées une sous-table indexée sur 10 bits contient-elle ?",
  "1 024",
  "10",
  "Dix bits représentent 2 puissance 10 positions.",
);

lesson(
  5,
  "defaut-de-page",
  "Pagination à la demande et défauts de page",
  "Une application ouvre un gros fichier mais ne consulte que sa première page.",
  [
    [
      "app",
      "Premier accès",
      "Page absente",
      "Déclencher une faute",
      "Le système peut réserver une région virtuelle sans charger immédiatement son contenu. Au premier accès à une page absente, le processeur déclenche une exception synchrone et transmet le contrôle au noyau.",
    ],
    [
      "disk",
      "Fichier",
      "Bloc demandé",
      "Vérifier puis charger",
      "Le noyau vérifie que l’accès est autorisé. Si la page du fichier manque aussi au cache, il réserve un cadre et lance une lecture. Le thread attend pendant que d’autres peuvent avancer.",
    ],
    [
      "ram",
      "Cadre rempli",
      "Instruction reprise",
      "Relancer l’accès",
      "Une fois les données disponibles, le noyau met à jour la traduction et permet la reprise de l’instruction. Une page anonyme neuve peut simplement être remplie de zéros, sans accès au disque.",
    ],
  ],
  "Une page absente signifie-t-elle toujours que l’adresse est illégale ?",
  "Non",
  "Oui",
  "La région peut être valide et son chargement différé.",
);

lesson(
  5,
  "remplacement",
  "Remplacement de pages",
  "Trois cadres contiennent A, B, C dans leur ordre d’arrivée. Après les accès A, B, C, A, il faut charger D.",
  [
    [
      "grid",
      "FIFO",
      "Sortie A",
      "Comparer les âges",
      "FIFO expulse la page entrée la première. Relire A ne change pas son ordre d’arrivée. Les cadres contiennent donc D, B et C après le remplacement.",
    ],
    [
      "grid",
      "LRU",
      "Sortie B",
      "Comparer les derniers accès",
      "LRU expulse la page dont le dernier usage est le plus ancien. La dernière lecture de A la rend récente. B a été utilisée avant C et A, elle cède donc sa place.",
    ],
    [
      "cycle",
      "Horloge",
      "Bit de référence",
      "Approcher la récence",
      "L’algorithme de l’horloge parcourt les cadres. Il remet à zéro un bit de référence à un et avance. Il choisit le premier cadre rencontré avec un bit à zéro. Une page modifiée peut nécessiter une écriture avant réutilisation.",
    ],
  ],
  "Quelle page FIFO expulse-t-il malgré sa relecture récente ?",
  "A",
  "B",
  "FIFO ne consulte que l’ordre d’entrée.",
);

lesson(
  5,
  "ecroulement",
  "Écroulement et ensemble de travail",
  "Pourquoi lancer une tâche supplémentaire peut-il ralentir toutes les autres ?",
  [
    [
      "grid",
      "Fenêtre récente",
      "A B A C A",
      "Mesurer l’ensemble de travail",
      "Sur les cinq dernières références, on rencontre trois pages distinctes, A, B et C. Elles forment l’ensemble de travail de cette fenêtre. Sa taille varie avec la phase du programme.",
    ],
    [
      "disk",
      "Pagination",
      "6 pages, 4 cadres",
      "Identifier l’écroulement",
      "Deux tâches parcourent chacune trois pages privées en boucle avec seulement quatre cadres au total. Elles risquent d’expulser des pages bientôt réutilisées. Quand les transferts dominent le calcul, on parle d’écroulement.",
    ],
    [
      "queue",
      "Admission",
      "Une tâche active",
      "Réduire la pression",
      "Suspendre temporairement une tâche peut laisser assez de cadres à l’autre. Pour vérifier l’effet, compare la fréquence des défauts et le travail utile achevé par seconde avant et après.",
    ],
  ],
  "Combien de pages distinctes contient la fenêtre A B A C A ?",
  "Trois",
  "Cinq",
  "Les répétitions de A ne comptent qu’une fois.",
);

lesson(
  5,
  "copie",
  "Copie sur écriture et fichiers mappés en mémoire",
  "Après fork, pourquoi deux processus peuvent-ils lire une grosse zone sans la dupliquer immédiatement ?",
  [
    [
      "process",
      "Parent et enfant",
      "Cadre commun",
      "Partager en lecture",
      "La copie sur écriture fait initialement pointer les pages privées des deux processus vers les mêmes cadres protégés en écriture. Les lectures restent possibles sans copie.",
    ],
    [
      "ram",
      "Écriture enfant",
      "Cadre privé",
      "Copier la page modifiée",
      "L’écriture de l’enfant provoque une faute. Si le cadre reste partagé, le noyau copie cette page dans un autre cadre et autorise l’écriture pour l’enfant. Le parent conserve sa version.",
    ],
    [
      "file",
      "Fichier mappé",
      "mmap",
      "Choisir le mode de mappage",
      "mmap associe une région virtuelle à un fichier. Avec MAP_PRIVATE, les changements restent privés par copie sur écriture. Avec MAP_SHARED, ils peuvent être visibles par d’autres mappages partagés et être reportés dans le fichier.",
    ],
  ],
  "Quel mode choisir pour annoter en mémoire sans modifier le fichier par ce mappage ?",
  "MAP_PRIVATE",
  "MAP_SHARED",
  "Les modifications privées ne sont pas reportées dans le fichier.",
);

lesson(
  6,
  "peripheriques",
  "Dialoguer avec les périphériques",
  "Comment le processeur confie-t-il une opération à un contrôleur ?",
  [
    [
      "cpu",
      "Commande",
      "Lire le bloc 8",
      "Écrire une commande",
      "Un contrôleur expose des registres de commande et d’état. Avec les entrées-sorties mappées en mémoire, le pilote utilise des adresses réservées pour accéder à ces registres.",
    ],
    [
      "disk",
      "Contrôleur",
      "Occupé",
      "Comparer deux attentes",
      "Par scrutation, le processeur relit l’état jusqu’à ce qu’il change. Cette méthode peut convenir à une attente très courte. Avec une interruption, le contrôleur peut signaler la fin pendant que le processeur travaille ailleurs.",
    ],
    [
      "ram",
      "Tampon DMA",
      "Bloc 8 reçu",
      "Déléguer le transfert",
      "Le pilote prépare une zone mémoire pour un transfert direct, ou DMA. Le contrôleur y dépose les données sans que le processeur recopie chaque octet. Le pilote doit encore vérifier le résultat.",
    ],
  ],
  "Quel mécanisme évite de faire copier chaque octet par le CPU ?",
  "Le DMA",
  "La scrutation",
  "Le DMA confie le transfert au matériel.",
);

lesson(
  6,
  "pilotes",
  "Pilotes et sous-système d’E/S",
  "Pourquoi une application peut-elle lire sur deux modèles de SSD avec le même appel ?",
  [
    [
      "app",
      "Application",
      "read()",
      "Employer une interface commune",
      "L’application exprime une lecture en octets sur un fichier ouvert. Elle ignore les registres du contrôleur et le protocole du disque.",
    ],
    [
      "kernel",
      "Sous-système",
      "Requête de bloc",
      "Organiser les demandes",
      "Le noyau consulte le cache et le système de fichiers. Si le bloc manque, la couche bloc peut regrouper des requêtes voisines avant de les placer dans une file.",
    ],
    [
      "disk",
      "Pilote NVMe",
      "Commande envoyée",
      "Adapter au matériel",
      "Le pilote traduit la requête dans le format du périphérique, prépare les buffers et interprète la réponse. Une erreur matérielle peut remonter jusqu’à l’application sous forme d’échec de lecture.",
    ],
  ],
  "Qui connaît le format des commandes NVMe ?",
  "Le pilote",
  "L’éditeur de texte",
  "Le pilote adapte l’interface du noyau au contrôleur.",
);

lesson(
  6,
  "dma",
  "La vie d’une requête d’E/S",
  "Suis une lecture bloquante de 4 Kio absents du cache.",
  [
    [
      "queue",
      "Soumission",
      "4 Kio en attente",
      "Mettre la requête en file",
      "Le noyau identifie le bloc du fichier, prépare un tampon et soumet une requête au pilote. Le thread demandeur s’endort et laisse le cœur à une autre tâche.",
    ],
    [
      "ram",
      "Transfert DMA",
      "4 096 octets",
      "Remplir la mémoire",
      "Le contrôleur lit les données et les transfère dans le tampon préparé. Le périphérique indique ensuite la fin de l’opération. Le noyau vérifie le statut avant d’utiliser les données.",
    ],
    [
      "app",
      "Retour de read",
      "4 096 reçus",
      "Réveiller le demandeur",
      "Le thread réveillé attend son tour. Lorsqu’il reprend, le chemin de lecture copie ici les données du cache dans son tampon utilisateur. Un prochain accès au même bloc peut être servi depuis le cache.",
    ],
  ],
  "Une nouvelle lecture du bloc encore en cache exige-t-elle un transfert du disque ?",
  "Non",
  "Oui",
  "La copie valide en RAM peut directement servir la lecture.",
);

lesson(
  6,
  "supports",
  "Disques durs et SSD",
  "Pourquoi de petites lectures dispersées coûtent-elles si cher sur un disque mécanique ?",
  [
    [
      "disk",
      "Disque dur",
      "Piste 40 → 90",
      "Décomposer la latence",
      "Le bras positionne la tête sur la piste voulue. Il faut ensuite attendre la rotation du secteur sous la tête avant de transférer les données. Les accès consécutifs amortissent ces délais.",
    ],
    [
      "grid",
      "Flash SSD",
      "Page de flash",
      "Repérer la granularité",
      "Un SSD accède à des cellules électroniques sans déplacement de tête. La flash se programme par pages mais s’efface par blocs plus grands, ce qui complique les petites réécritures.",
    ],
    [
      "table",
      "Contrôleur SSD",
      "L8 → P24",
      "Suivre une réécriture",
      "Le contrôleur peut écrire une nouvelle version ailleurs et changer la correspondance entre bloc logique et emplacement physique. Le nettoyage récupère les blocs en recopiant parfois des pages encore valides.",
    ],
  ],
  "Quel délai disparaît avec un SSD ?",
  "Le déplacement de la tête",
  "Le transfert des données",
  "La mémoire flash ne possède aucun bras mécanique.",
);

lesson(
  6,
  "disque",
  "Ordonnancement du disque",
  "La tête est à la piste 50. Les demandes arrivent dans l’ordre 90, 40, 60 et sont toutes prêtes.",
  [
    [
      "disk",
      "FCFS",
      "50 → 90 → 40 → 60",
      "Additionner les trajets",
      "Servir dans l’ordre d’arrivée coûte 40 + 50 + 20 = 110 pistes de déplacement. On ignore ici rotation et durée de transfert pour isoler le mouvement du bras.",
    ],
    [
      "queue",
      "SSTF",
      "50 → 40 → 60 → 90",
      "Choisir la piste proche",
      "SSTF privilégie la piste la plus proche. À égalité, on choisit ici 40. Le trajet vaut 10 + 20 + 30 = 60 pistes. Une arrivée continue de demandes proches peut retarder les pistes éloignées.",
    ],
    [
      "timeline",
      "LOOK",
      "50 → 60 → 90 → 40",
      "Conserver une direction",
      "LOOK monte jusqu’à la dernière demande dans cette direction puis inverse le mouvement. Le trajet vaut 10 + 30 + 50 = 90 pistes. SCAN poursuivrait jusqu’à la limite du disque avant de repartir.",
    ],
  ],
  "Combien de pistes économise SSTF par rapport à FCFS dans cet exemple ?",
  "50",
  "60",
  "La différence vaut 110 − 60.",
);

lesson(
  6,
  "raid",
  "RAID",
  "Comment répartir les données entre plusieurs disques et que reste-t-il après une panne ?",
  [
    [
      "grid",
      "RAID 0",
      "A B C D",
      "Répartir en bandes",
      "Deux disques de 1 To peuvent alterner les blocs pour offrir 2 To bruts utilisables. Sans redondance, la perte d’un seul disque rend une partie des blocs irrécupérable.",
    ],
    [
      "disk",
      "RAID 1",
      "Deux copies",
      "Dupliquer les écritures",
      "Avec deux disques de 1 To en miroir, les deux reçoivent les mêmes données. Il reste 1 To utile. Le miroir supporte la panne d’un disque mais réplique aussi une suppression accidentelle.",
    ],
    [
      "grid",
      "RAID 5",
      "2 To utiles",
      "Distribuer la parité",
      "Sur trois disques de 1 To, chaque bande contient deux blocs de données et un bloc de parité réparti à tour de rôle. On peut reconstruire un bloc manquant après une panne unique. Les petites écritures doivent aussi maintenir la parité.",
    ],
  ],
  "Quelle capacité utile offre le miroir de deux disques de 1 To ?",
  "1 To",
  "2 To",
  "Les deux supports contiennent les mêmes données.",
);

lesson(
  7,
  "fichiers",
  "Fichiers et répertoires",
  "Que désigne le chemin /cours/note.txt sur un système Unix ?",
  [
    [
      "file",
      "Racine",
      "/cours",
      "Résoudre un chemin",
      "Un chemin absolu part de la racine. Le système cherche l’entrée cours puis parcourt ce répertoire pour trouver note.txt. Chaque répertoire traversé doit autoriser la recherche.",
    ],
    [
      "table",
      "Répertoire",
      "note.txt → 42",
      "Séparer nom et identité",
      "L’entrée associe le nom à l’inode 42. Un second lien physique peut désigner le même inode dans ce système de fichiers. Modifier les données via un nom rend le changement visible via l’autre.",
    ],
    [
      "app",
      "Éditeur",
      "fd 3 ouvert",
      "Comprendre la suppression",
      "Après ouverture, l’éditeur utilise un descripteur. Retirer le dernier nom ne coupe pas l’accès déjà ouvert. Les blocs peuvent être récupérés quand il ne reste plus de lien ni de référence ouverte au fichier.",
    ],
  ],
  "Que reste-t-il si on retire un seul des deux liens physiques ?",
  "Un nom vers le même fichier",
  "Un fichier vide",
  "Le deuxième lien désigne toujours le même inode.",
);

lesson(
  7,
  "inodes",
  "L’intérieur d’un système de fichiers",
  "L’éditeur lit 9 octets de note.txt. Quelles structures relient son descripteur au disque ?",
  [
    [
      "app",
      "Éditeur",
      "read(3, …, 9)",
      "Suivre le descripteur",
      "Dans ce processus, l’entrée 3 de la table des descripteurs renvoie à une description de fichier ouvert. Un autre processus peut utiliser le même numéro pour un tout autre fichier.",
    ],
    [
      "table",
      "Fichier ouvert",
      "Position 0 → 9",
      "Situer le curseur",
      "La description ouverte contient notamment la position courante et les indicateurs d’ouverture. Si neuf octets sont lus à partir de zéro, la prochaine lecture séquentielle commence à neuf.",
    ],
    [
      "file",
      "Inode 42",
      "Bloc 18",
      "Localiser le contenu",
      "L’inode indique la taille, les permissions et les références aux blocs de données. Ici le premier bloc est le 18. Le système peut le retrouver dans son cache ou en demander la lecture au stockage.",
    ],
  ],
  "Où se trouve la position partagée par deux descripteurs issus de dup ?",
  "Dans la description ouverte",
  "Dans le nom du fichier",
  "dup conserve une référence à la même description ouverte.",
);

lesson(
  7,
  "allocation",
  "Allouer les blocs",
  "Un fichier grandit sur un disque où seuls les blocs 7, 12 et 19 sont libres.",
  [
    [
      "grid",
      "Contiguë",
      "3 blocs séparés",
      "Évaluer la contiguïté",
      "Une allocation strictement contiguë exige trois blocs voisins. Elle échoue ici malgré trois places libres. Avec une plage contiguë, une simple addition aurait suffi pour trouver le bloc suivant.",
    ],
    [
      "table",
      "Chaîne et FAT",
      "7 → 12 → 19",
      "Suivre les liens",
      "Une chaîne place dans chaque bloc la référence au suivant. Une FAT regroupe ces liens dans une table. Dans les deux cas, on suit 7 puis 12 avant d’atteindre 19 en partant du début.",
    ],
    [
      "file",
      "Index",
      "[7, 12, 19]",
      "Accéder directement",
      "Un index contient les adresses des blocs dans l’ordre logique du fichier. L’entrée de rang 2, en commençant à zéro, donne directement 19. L’index occupe lui-même de la place.",
    ],
  ],
  "Quel bloc physique contient le deuxième bloc logique du fichier ?",
  "12",
  "19",
  "Le deuxième élément de la liste est 12.",
);

lesson(
  7,
  "journal",
  "Cohérence après panne et journalisation",
  "Une coupure survient pendant la création d’un fichier. Comment éviter une allocation sans propriétaire ?",
  [
    [
      "grid",
      "Allocation",
      "Bloc 12 réservé",
      "Repérer une écriture partielle",
      "Créer le fichier modifie plusieurs structures, dont la carte des blocs libres, l’inode et le répertoire. Si seule la réservation est durable, le bloc peut rester occupé sans être accessible.",
    ],
    [
      "file",
      "Journal",
      "Transaction validée",
      "Grouper les modifications",
      "Dans un journal de métadonnées à rejeu, le système écrit d’abord les changements dans le journal puis rend durable une marque de validation. Il peut ensuite recopier les nouvelles valeurs vers leurs emplacements définitifs.",
    ],
    [
      "disk",
      "Redémarrage",
      "Rejeu terminé",
      "Rétablir la cohérence",
      "Après la panne, le système rejoue les transactions validées encore nécessaires et ignore les entrées incomplètes. Un journal limité aux métadonnées ne garantit pas que le dernier texte saisi ait atteint le disque.",
    ],
  ],
  "Une transaction sans marque de validation complète doit-elle être rejouée dans ce modèle ?",
  "Non",
  "Oui",
  "Seules les transactions validées sont éligibles au rejeu.",
);

lesson(
  8,
  "permissions",
  "Protection et contrôle d’accès",
  "Léa possède un fichier de mode 640. Sami appartient au groupe du fichier. Peut-il le modifier ?",
  [
    [
      "process",
      "Identité",
      "Sami, groupe projet",
      "Identifier le demandeur",
      "L’authentification établit une identité. L’autorisation détermine ensuite les opérations permises. Pour cet exemple Unix, on suppose un utilisateur ordinaire, sans ACL supplémentaire et avec un chemin accessible.",
    ],
    [
      "table",
      "Mode 640",
      "rw- r-- ---",
      "Décoder les droits",
      "Les trois chiffres décrivent propriétaire, groupe et autres. Lecture vaut 4, écriture 2 et exécution 1. Léa dispose de 6, soit lecture et écriture. Le groupe reçoit seulement 4.",
    ],
    [
      "lock",
      "Décision",
      "Écriture refusée",
      "Appliquer la classe pertinente",
      "Sami relève de la classe groupe. Il peut lire mais pas ouvrir ce fichier en écriture. Les droits de suppression d’une entrée dépendent aussi du répertoire qui la contient.",
    ],
  ],
  "Quel mode ajoute l’écriture au groupe sans changer les autres classes ?",
  "660",
  "646",
  "Le chiffre central passe de 4 à 6.",
);

lesson(
  8,
  "attaques",
  "Attaques contre le système",
  "Trois incidents frappent un service. Comment distinguer ce qui a été compromis ?",
  [
    [
      "file",
      "Confidentialité",
      "Lecture indue",
      "Identifier une divulgation",
      "Un rapport privé devient accessible à des comptes non autorisés. Même si son contenu reste intact, sa confidentialité est compromise. Les journaux d’accès aident à préciser les consultations observées.",
    ],
    [
      "table",
      "Intégrité",
      "Donnée altérée",
      "Repérer une modification",
      "Un montant change sans opération autorisée. L’intégrité est en cause. Comparer l’historique à une référence de confiance aide à distinguer une altération d’une modification légitime.",
    ],
    [
      "queue",
      "Disponibilité",
      "Service saturé",
      "Évaluer une interruption",
      "Quand les ressources sont saturées, les utilisateurs légitimes peuvent perdre l’accès au service. Un déni de service vise cette disponibilité. Il faut examiner les mesures de charge avant de conclure à une attaque.",
    ],
  ],
  "Quel objectif est directement atteint si un tiers lit une fiche privée sans la modifier ?",
  "La confidentialité",
  "L’intégrité",
  "La divulgation suffit à rompre la confidentialité.",
);

lesson(
  8,
  "privileges",
  "Défense",
  "Un service de miniatures traite des images déposées par des utilisateurs. Comment limiter les dégâts d’un incident ?",
  [
    [
      "lock",
      "Privilèges",
      "Lecture ciblée",
      "Réduire les autorisations",
      "Le service a besoin de lire les images reçues et d’écrire dans le dossier des miniatures. Un compte dédié sans droits d’administration limite les fichiers qu’un incident pourrait toucher.",
    ],
    [
      "stack",
      "Isolation",
      "Quota mémoire",
      "Ajouter des barrières",
      "Maintenir les bibliothèques à jour réduit l’exposition aux défauts connus. Isoler le traitement et limiter la mémoire par tâche évite qu’une image trop coûteuse ne monopolise toutes les ressources.",
    ],
    [
      "disk",
      "Restauration",
      "Copie testée",
      "Préparer la reprise",
      "Les journaux et les alertes permettent de repérer des comportements inhabituels. Des sauvegardes séparées, avec des essais de restauration, aident à récupérer des données après une perte.",
    ],
  ],
  "Le service doit-il pouvoir modifier les originaux pour créer des miniatures ailleurs ?",
  "Non",
  "Oui",
  "Le moindre privilège limite les droits aux opérations nécessaires.",
);

lesson(
  9,
  "machines-virtuelles",
  "Machines virtuelles et hyperviseurs",
  "Comment lancer deux systèmes avec des noyaux différents sur une seule machine ?",
  [
    [
      "cores",
      "Hôte",
      "4 cœurs physiques",
      "Inventorier le matériel",
      "L’hôte fournit processeurs, mémoire et périphériques. Les extensions de virtualisation du processeur permettent d’exécuter directement une grande partie des instructions des systèmes invités.",
    ],
    [
      "kernel",
      "Hyperviseur",
      "6 vCPU",
      "Distribuer les ressources",
      "L’hyperviseur présente du matériel virtuel à chaque invité. Il répartit les processeurs virtuels sur les cœurs disponibles et contrôle les accès aux ressources physiques. Six vCPU peuvent donc se partager quatre cœurs.",
    ],
    [
      "stack",
      "Invités",
      "2 noyaux",
      "Séparer les systèmes",
      "Chaque machine virtuelle démarre son noyau, ses pilotes virtuels et ses applications. Redémarrer un invité ne nécessite généralement pas de redémarrer l’autre. Chacun consomme aussi de la mémoire pour son propre système.",
    ],
  ],
  "Créer six vCPU ajoute-t-il deux cœurs physiques à l’hôte ?",
  "Non",
  "Oui",
  "Les vCPU se partagent le matériel existant.",
);

lesson(
  9,
  "conteneurs",
  "Conteneurs",
  "Pourquoi deux services Linux isolés peuvent-ils chacun afficher un processus numéro 1 ?",
  [
    [
      "process",
      "Espaces de noms",
      "PID 1 et PID 1",
      "Isoler les vues",
      "Un conteneur regroupe des processus avec des vues limitées du système. Les espaces de noms de PID permettent à chacun de voir son premier processus comme PID 1. L’hôte les distingue avec ses propres identifiants.",
    ],
    [
      "table",
      "Cgroups",
      "Limite 512 Mio",
      "Limiter les ressources",
      "Les groupes de contrôle comptabilisent et peuvent plafonner la consommation de mémoire ou de CPU. Un espace de noms de PID seul ne limite aucune quantité de mémoire.",
    ],
    [
      "kernel",
      "Noyau hôte",
      "Noyau commun",
      "Comparer avec une VM",
      "Les images peuvent fournir des bibliothèques et des outils différents. Les appels système des conteneurs Linux natifs rejoignent pourtant le même noyau hôte. Cette dépendance commune influence l’isolation et la compatibilité.",
    ],
  ],
  "Quel mécanisme applique une limite mémoire au groupe de processus ?",
  "Les cgroups",
  "L’espace de noms de PID",
  "Les cgroups contrôlent la consommation de ressources.",
);

lesson(
  10,
  "programme",
  "La vie d’un programme",
  "Du terminal à la fermeture, suis un outil qui compte les lignes d’un fichier.",
  [
    [
      "app",
      "Terminal",
      "wc -l note.txt",
      "Lancer la commande",
      "Le shell crée un enfant qui remplace son programme par wc. Le noyau prépare son espace virtuel avec le code, les données et une pile contenant notamment les arguments.",
    ],
    [
      "ram",
      "Exécution",
      "Pages et lectures",
      "Relier CPU, mémoire et E/S",
      "L’ordonnanceur donne un cœur au thread. Les premières instructions peuvent provoquer des défauts de page. L’outil ouvre note.txt et lit par blocs. Une lecture bloquante laisse une autre tâche avancer.",
    ],
    [
      "process",
      "Fin",
      "Statut 0",
      "Restituer les ressources",
      "Après avoir compté les fins de ligne, wc écrit le résultat sur la sortie standard et termine. Le noyau ferme les descripteurs restants et libère l’espace d’adressage. Le shell collecte le statut puis affiche son invite.",
    ],
  ],
  "Pendant une lecture bloquée, le cœur doit-il rester inactif ?",
  "Non, une autre tâche peut avancer",
  "Oui, jusqu’au retour de read",
  "L’ordonnanceur peut choisir un autre thread prêt.",
);

lesson(
  10,
  "touche",
  "Ce qui se passe quand on appuie sur une touche",
  "Tu presses une touche dans l’éditeur. Comment le caractère « a » apparaît-il à l’écran ?",
  [
    [
      "keyboard",
      "Clavier USB",
      "Touche pressée",
      "Détecter la pression",
      "Le clavier détecte le contact et prépare un rapport indiquant la touche physique. Le contrôleur USB de l’hôte interroge le périphérique à intervalles réguliers et peut signaler la fin du transfert par interruption.",
    ],
    [
      "kernel",
      "Entrée système",
      "Événement reçu",
      "Acheminer l’événement",
      "Le pilote transforme le rapport en événement d’entrée. Dans une session graphique, le système de fenêtrage dirige l’événement vers la fenêtre active. La disposition du clavier et les modificateurs participent à la conversion en caractère.",
    ],
    [
      "app",
      "Éditeur",
      "a",
      "Dessiner le caractère",
      "Quand son thread reprend, l’éditeur insère le caractère dans le document en mémoire et demande un rafraîchissement. Le rendu produit les pixels que le compositeur présente à l’écran. L’enregistrement du fichier est une opération séparée.",
    ],
  ],
  "L’apparition du caractère prouve-t-elle qu’il est enregistré sur le disque ?",
  "Non",
  "Oui",
  "L’affichage peut précéder toute sauvegarde du document.",
);
