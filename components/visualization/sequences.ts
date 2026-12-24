// Each station names the outgoing message and, by default, sends it to the next station.
export type SymbolName =
  | "cpu"
  | "os"
  | "ram"
  | "disk"
  | "app"
  | "file"
  | "folder"
  | "lock"
  | "key"
  | "clock"
  | "queue"
  | "task"
  | "user"
  | "page"
  | "map"
  | "alert"
  | "keyboard"
  | "vm"
  | "box"
  | "image"
  | "network"
  | "check"
  | "stop"
  | "calc"
  | "chip";
type Station = [
  symbol: SymbolName,
  name: string,
  message?: string,
  destination?: number,
];
function sequence(detail: string, ...stations: Station[]) {
  return { detail, stations };
}
export type Sequence = ReturnType<typeof sequence>;
export const sequences: Record<string, Sequence[]> = {
  demarrage: [
    sequence(
      "Même quand le disque est vide, l’ordinateur sait afficher ses réglages. Sa carte mère contient déjà un petit programme, le micrologiciel. Au démarrage, celui-ci prépare notamment la mémoire vive, puis consulte l’ordre de démarrage pour savoir où chercher le programme suivant.",
      ["cpu", "Processeur", "Exécution"],
      ["chip", "UEFI", "Recherche"],
      ["disk", "Disque choisi"],
    ),
    sequence(
      "Le chargeur sert de relais entre le micrologiciel et le système choisi. Imagine un ordinateur où Linux et Windows sont installés ensemble. Ton choix dans le menu détermine quel noyau sera copié en RAM et à quelle adresse le processeur poursuivra son travail.",
      ["disk", "Partition", "Noyau"],
      ["task", "Chargeur", "Copie en RAM"],
      ["ram", "Mémoire vive"],
    ),
    sequence(
      "Le noyau sait gérer le matériel, mais il lui faut des programmes pour offrir un environnement utilisable. Sous Linux, le premier processus, souvent systemd, organise le démarrage des services. L’un d’eux peut afficher l’écran où tu saisis ton mot de passe.",
      ["os", "Noyau", "Création"],
      ["task", "Processus 1", "Lancement"],
      ["app", "Connexion"],
    ),
  ],
  "appels-systeme": [
    sequence(
      "Un appel système permet à un programme de demander une opération au noyau. Le descripteur est un petit numéro qui désigne un fichier déjà ouvert dans ce processus. Avec read, l’éditeur précise aussi où ranger les données et combien d’octets il peut recevoir.",
      ["app", "Éditeur", "read · 100 o"],
      ["cpu", "Processeur", "Mode noyau"],
      ["os", "Noyau"],
    ),
    sequence(
      "Imagine que l’éditeur réutilise par erreur le numéro d’un fichier déjà fermé. Le noyau doit retrouver une entrée valide avant de lire. Il vérifie aussi que le programme peut écrire dans la zone prévue, afin de protéger les données des autres processus.",
      ["os", "Noyau", "Numéro"],
      ["map", "Fichier ouvert", "Destination"],
      ["ram", "Tampon"],
    ),
    sequence(
      "La quantité demandée est un maximum. S’il reste 32 octets, l’éditeur ne doit interpréter que ces 32 octets du tampon. Le reste peut contenir des données anciennes. Une nouvelle lecture à la fin de ce fichier ordinaire renverra zéro.",
      ["disk", "Disque", "Bloc"],
      ["os", "Noyau", "32 octets"],
      ["app", "Éditeur"],
    ),
  ],
  etats: [
    sequence(
      "Un processus est une instance d’un programme en cours d’utilisation. Prêt signifie que rien ne l’empêche d’avancer dès qu’un cœur se libère. Pendant ces deux millisecondes, le téléchargement existe bien en mémoire, même si aucune de ses instructions ne s’exécute.",
      ["task", "Téléchargement", "Arrivée"],
      ["queue", "File des prêts", "Après 2 ms"],
      ["cpu", "Cœur libre"],
    ),
    sequence(
      "Pour reprendre une tâche au bon endroit, le processeur récupère notamment l’adresse de sa prochaine instruction. Observe la durée entre sa sélection et sa demande réseau. Elle a travaillé pendant trois millisecondes, puis elle ne peut plus avancer sans nouvelles données.",
      ["cpu", "Cœur · 2 ms", "Calcul · 3 ms"],
      ["task", "Lecture · 5 ms", "Paquet absent"],
      ["clock", "Bloqué"],
    ),
    sequence(
      "Une tâche bloquée attend un événement précis. La sélectionner plus souvent serait inutile tant que le paquet manque. Son arrivée déclenche un réveil, c’est-à-dire un retour dans la file des candidats. Le processeur peut encore être occupé à ce moment.",
      ["network", "Réseau", "Paquet"],
      ["os", "Réveil · 13 ms", "Insertion"],
      ["queue", "File des prêts"],
    ),
  ],
  threads: [
    sequence(
      "Un thread est un fil d’exécution au sein d’un processus. Quand un clic lance une première fonction, puis une deuxième, la pile garde la trace des appels en cours. En revenant de la deuxième fonction, A retrouve exactement où continuer le traitement du clic.",
      ["user", "Utilisateur", "Clic"],
      ["task", "Thread A", "Coordonnées"],
      ["page", "Pile A"],
    ),
    sequence(
      "Pendant que B reconstruit les lignes de l’image, A peut répondre à un défilement. Chaque thread garde sa propre position dans le code. Même avec un seul cœur, alterner entre les deux évite que l’interface attende la fin du décodage pour réagir.",
      ["image", "Image JPEG", "Ligne à lire"],
      ["task", "Thread B", "Indice"],
      ["page", "Pile B"],
    ),
    sequence(
      "Le tas est une région de mémoire que les threads du processus peuvent partager. Si A dessine trop tôt, certaines lignes risquent de manquer. B termine les écritures puis utilise un mécanisme de synchronisation pour indiquer à A que la lecture peut commencer.",
      ["task", "Thread B", "Pixels"],
      ["ram", "Tampon partagé", "Image prête"],
      ["app", "Interface A"],
    ),
  ],
  bases: [
    sequence(
      "L’ordonnanceur choisit quelle tâche prête recevra le processeur. On appelle arrivée l’instant où une tâche rejoint les candidates. Sur une horloge commune, place d’abord son arrivée à 2 ms, puis le premier instant où elle obtient effectivement le cœur.",
      ["task", "Arrivée · 2 ms", "En attente"],
      ["queue", "File prête", "Sélection"],
      ["cpu", "Début · 5 ms"],
    ),
    sequence(
      "Pour mesurer la réactivité, démarre un chronomètre à l’arrivée de la tâche et arrête-le dès sa première instruction. Les deux premières millisecondes de l’horloge précèdent son arrivée. Elles ne font donc pas partie de son délai de réponse.",
      ["clock", "Arrivée · 2 ms", "Jusqu’à 5 ms"],
      ["calc", "5 − 2", "3 ms"],
      ["clock", "Réponse"],
    ),
    sequence(
      "Pour connaître le temps total perçu, laisse cette fois tourner le chronomètre jusqu’au résultat. La tâche a passé trois millisecondes à attendre puis quatre à calculer. La somme donne le même résultat que la différence entre la fin et l’arrivée.",
      ["queue", "Attente", "3 ms"],
      ["cpu", "Calcul", "4 ms de plus"],
      ["check", "Séjour · 7 ms"],
    ),
  ],
  "fcfs-sjf-srtf": [
    sequence(
      "FCFS sert les tâches dans leur ordre d’arrivée, comme à une caisse. P3 arrive à 1 ms et ne demande qu’une milliseconde de calcul. Elle attend pourtant dix millisecondes derrière les deux autres. Une tâche longue en tête peut donc retarder tout le groupe.",
      ["task", "P1 · 0 à 7", "Puis P2"],
      ["task", "P2 · 7 à 11", "Puis P3"],
      ["task", "P3 · 11 à 12"],
    ),
    sequence(
      "SJF choisit la tâche prête dont le calcul prévu est le plus court. À zéro, P3 n’est pas encore arrivée. Elle doit attendre que P2 finisse, car cette variante laisse la tâche choisie aller au bout. Compare sa fin à 5 ms avec les 12 ms du premier scénario.",
      ["task", "P2 · 0 à 4", "Durée · 1 ms"],
      ["task", "P3 · 4 à 5", "Durée · 7 ms"],
      ["task", "P1 · 5 à 12"],
    ),
    sequence(
      "SRTF réévalue le choix à chaque arrivée. La préemption consiste à reprendre le cœur à P2 tout en conservant son avancement. P3 peut finir dès 2 ms. P2 utilise ensuite ses trois millisecondes restantes et P1 clôt le calcul à 12 ms.",
      ["task", "P2 · 0 à 1", "Préemption"],
      ["task", "P3 · 1 à 2", "Reprise"],
      ["task", "P2 · 2 à 5", "Dernier tour"],
      ["task", "P1 · 5 à 12"],
    ),
  ],
  tourniquet: [
    sequence(
      "Le quantum est le temps maximal accordé à une tâche avant de redonner leur chance aux autres. A commence avec cinq millisecondes à effectuer. Après son premier passage, elle garde ses progrès et attend son prochain tour derrière B.",
      ["task", "A · 5 ms", "Tour de 2 ms"],
      ["cpu", "Processeur", "Reste 3 ms"],
      ["queue", "Derrière B"],
    ),
    sequence(
      "B achève son travail en un seul passage. À partir de 4 ms, A n’a plus de concurrent. À 6 ms, le système la sélectionne à nouveau pour la dernière milliseconde. Un tour peut donc durer moins que le quantum prévu.",
      ["task", "B · 2 à 4", "B termine"],
      ["task", "A · 4 à 6", "Encore 1 ms"],
      ["check", "Fin · 7 ms"],
    ),
    sequence(
      "Imagine deux files, l’une pour les tâches urgentes et l’autre pour les tâches ordinaires. Le système choisit d’abord la file prioritaire qui contient du travail. Ensuite seulement, il applique le tourniquet aux tâches de cette file. Un flux continu d’urgences peut retarder les autres.",
      ["queue", "Priorités", "File retenue"],
      ["queue", "Même niveau", "À son tour"],
      ["cpu", "Processeur"],
    ),
  ],
  "files-multiniveaux": [
    sequence(
      "Une file regroupe les tâches qui attendent le processeur. Ici Q0 est plus prioritaire que Q1, elle-même plus prioritaire que Q2. La sélection s’arrête dès qu’une file contient du travail. P3 gagne donc le premier tour même si P1 attend déjà.",
      ["queue", "Q0 · P3", "P3 choisie", 3],
      ["queue", "Q1 · P2"],
      ["queue", "Q2 · P1"],
      ["cpu", "Processeur"],
    ),
    sequence(
      "Le niveau d’une tâche peut changer selon son utilisation du cœur. P3 consomme toute sa tranche sans terminer. On la déplace dans la file inférieure avec trois millisecondes encore à exécuter. P2, déjà dans cette file, conserve sa place devant elle.",
      ["queue", "Q0 · P3", "2 ms sur 5"],
      ["cpu", "Processeur", "P3 · 3 ms"],
      ["queue", "Q1 · P2 puis P3"],
    ),
    sequence(
      "On parle de famine lorsqu’une tâche prête n’obtient jamais le processeur. Imagine des tâches courtes qui arrivent sans cesse en Q0. Une remontée périodique donne à P1 une chance de concourir au même niveau que ces nouvelles venues.",
      ["queue", "Q2 · P1", "Délai atteint"],
      ["clock", "Regain", "P1 remonte"],
      ["queue", "Q0"],
    ),
    sequence(
      "En Q1, un passage peut durer quatre millisecondes. P2 termine à 6 ms. P3 a déjà travaillé deux millisecondes en Q0, il lui en reste donc trois. Dès 9 ms, le processeur peut passer à P1 sans attendre la fin du tour théorique.",
      ["task", "P2 · 2 à 6", "P2 termine"],
      ["task", "P3 · 6 à 9", "Cœur libre"],
      ["task", "P1 · 9 ms"],
    ),
    sequence(
      "La préemption donne immédiatement la main à une tâche plus prioritaire. Le système garde la position de P1 après une milliseconde de travail. Une fois P4 terminée, P1 peut donc reprendre à 11 ms sans recommencer son calcul.",
      ["task", "P1 en Q2", "Arrivée P4"],
      ["cpu", "P4 · 10 à 11", "Reprise P1"],
      ["task", "P1 en Q2"],
    ),
    sequence(
      "Distingue la quantité totale de calcul restant et la durée du prochain tour. P1 a travaillé de 9 à 10 puis de 11 à 12 ms. Sur huit millisecondes prévues, six restent à fournir. Son passage en Q0 lui en donne deux immédiatement.",
      ["queue", "Q2 · reste 6", "Regain"],
      ["queue", "Q0 · 12 à 14", "Reste 4 ms"],
      ["queue", "Q1 · P1"],
    ),
    sequence(
      "Reconstitue la durée de P1 malgré ses interruptions. Ses deux premiers passages totalisent deux millisecondes, puis elle travaille deux millisecondes en Q0 et quatre en Q1. On retrouve huit millisecondes. Changer sa priorité a modifié les instants de calcul, sans changer la quantité de travail.",
      ["task", "P1 · 14 ms", "4 ms en Q1"],
      ["cpu", "Dernier tour", "Fin de P1"],
      ["check", "Total · 18 ms"],
    ),
  ],
  multicoeur: [
    sequence(
      "Un cœur est une unité capable d’exécuter des instructions. Les deux cœurs avancent en parallèle, donc le dernier à finir détermine la durée du lot. Le premier accumule douze millisecondes de travail. Le second finit dès la quatrième et attend les huit suivantes.",
      ["queue", "Trois tâches", "3 × 4 ms", 2],
      ["queue", "Une tâche", "4 ms", 3],
      ["cpu", "Cœur 1 · 12 ms"],
      ["cpu", "Cœur 2 · 4 ms"],
    ),
    sequence(
      "Migrer une tâche consiste à la faire exécuter sur un autre cœur. Ici, déplacer une seule tâche suffit pour que les deux cœurs terminent ensemble. Les seize millisecondes de travail se répartissent sur huit millisecondes de temps réel grâce au parallélisme.",
      ["queue", "File 1 · 12 ms", "Une tâche"],
      ["task", "Migration", "4 ms"],
      ["queue", "File 2 · 8 ms"],
    ),
    sequence(
      "Le cache garde à proximité du cœur des données récemment utilisées. Après le déplacement, le second cœur doit parfois les chercher plus loin. La migration reste intéressante ici, car le lot finit trois millisecondes plus tôt que dans la répartition initiale.",
      ["cpu", "Nouveau cœur", "Données ?"],
      ["ram", "Mémoire", "Coût · 1 ms"],
      ["clock", "Fin · 9 ms"],
    ),
  ],
  mutex: [
    sequence(
      "Un incrément augmente un compteur d’une unité. Si l’opération est décomposée, chaque thread commence par prendre une copie de la valeur. Quand A et B lisent avant la première écriture, ils partent tous deux du même nombre, même si l’un termine son calcul plus tard.",
      ["task", "A lit 7", "Lit 7", 2],
      ["task", "B lit 7", "Lit 7"],
      ["ram", "Compteur · 7"],
    ),
    sequence(
      "Imagine un compteur de billets vendus. Deux achats devraient faire passer le total de sept à neuf. Pourtant, chaque thread ajoute un à sa propre copie de sept. Écrire deux fois huit efface la trace d’un achat. Le résultat dépend de l’ordre des opérations.",
      ["task", "Thread A", "Écrit 8", 2],
      ["task", "Thread B", "Écrit 8"],
      ["ram", "Total · 8"],
    ),
    sequence(
      "Un mutex est un verrou que seul un thread à la fois peut détenir. La section critique englobe les trois gestes, lire, calculer et écrire. Si on verrouillait uniquement l’écriture, B pourrait encore avoir lu sept trop tôt. Ici B attend la mise à jour complète.",
      ["task", "A lit 7", "Écrit 8"],
      ["lock", "Libération", "B lit 8"],
      ["task", "Thread B", "Écrit 9"],
      ["ram", "Total · 9"],
    ),
  ],
  interblocage: [
    sequence(
      "Une ressource exclusive ne peut servir qu’à un utilisateur à la fois. Imagine deux travaux qui nécessitent à la fois une numérisation et une impression. Pour le moment chacun possède un appareil. Le problème survient si chacun conserve le premier en réclamant le second.",
      ["user", "Alice", "Réserve A", 2],
      ["user", "Bob", "Réserve B", 3],
      ["chip", "Scanner A"],
      ["file", "Imprimante B"],
    ),
    sequence(
      "Un interblocage est une attente circulaire qui empêche toute progression. Suis les demandes entre les deux personnes. La seule personne qui pourrait libérer l’imprimante attend justement le scanner détenu par Alice. Leur donner plus de temps processeur ne suffit pas.",
      ["user", "Alice · A", "Attend B"],
      ["user", "Bob · B", "Attend A"],
      ["lock", "Cycle bloqué", "Retour à A", 0],
    ),
    sequence(
      "Fixer le même ordre de réservation pour tous élimine ce cycle. Bob demande d’abord le scanner. Comme Alice le détient, Bob attend les mains libres. L’imprimante reste donc disponible pour Alice, qui termine son travail et rend les deux appareils.",
      ["user", "Alice", "Réserve A"],
      ["chip", "Scanner A", "Puis B"],
      ["file", "Imprimante B", "Libération"],
      ["user", "Tour de Bob"],
    ),
  ],
  pagination: [
    sequence(
      "La mémoire virtuelle est l’espace d’adresses que voit un programme. Découpe-le en pages de taille fixe comme un livre dont chaque page contient 4 096 cases. La page zéro finit à 4 095. L’adresse 5 000 se situe donc 904 octets après le début de la suivante.",
      ["calc", "Adresse 5 000", "÷ 4 096"],
      ["page", "Page 1", "Reste"],
      ["file", "Décalage 904"],
    ),
    sequence(
      "La MMU est le composant qui traduit les adresses utilisées par le programme. Elle consulte une correspondance entre une page virtuelle et un cadre, une zone de même taille dans la RAM. La page 1 peut ainsi se trouver loin de la page 0 en mémoire physique.",
      ["page", "Page 1", "Traduction"],
      ["map", "Table des pages", "Cadre 6"],
      ["ram", "Mémoire vive"],
    ),
    sequence(
      "La traduction change le numéro du bloc, tout en gardant la position de l’octet à l’intérieur. Repars de la première adresse du cadre 6 et avance de 904 octets. Tu retrouves ainsi le même octet que celui demandé à l’adresse virtuelle 5 000.",
      ["ram", "Cadre 6", "6 × 4 096"],
      ["calc", "Début 24 576", "+ 904"],
      ["check", "Octet 25 480"],
    ),
  ],
  "defaut-de-page": [
    sequence(
      "Un défaut de page interrompt une instruction quand la traduction demandée ne peut pas être utilisée. Une page absente peut très bien contenir des données légitimes encore sur disque. Le noyau consulte la carte mémoire du processus pour distinguer ce cas d’un accès interdit.",
      ["cpu", "Lecture", "Page 2"],
      ["map", "Table des pages", "Absente"],
      ["os", "Vérification"],
    ),
    sequence(
      "Pour installer la page demandée, il faut une place en RAM. Si la page évincée contient des changements qui n’existent nulle part ailleurs, l’écraser les ferait perdre. Dans ce scénario, on sauvegarde donc la page 7 avant de réaffecter sa place.",
      ["page", "Page 7 modifiée", "Sauvegarde"],
      ["disk", "Stockage", "Place libérée"],
      ["ram", "Cadre 4"],
    ),
    sequence(
      "La page 2 peut maintenant occuper le cadre 4. Le noyau corrige la table des pages et invalide les anciennes traductions nécessaires. Lorsque le processeur réessaie, le programme utilise exactement la même adresse virtuelle, mais la donnée est désormais accessible.",
      ["disk", "Page 2", "Chargement"],
      ["ram", "Cadre 4", "Page présente"],
      ["cpu", "Nouvel essai"],
    ),
  ],
  interruptions: [
    sequence(
      "Une interruption est un signal qui attire l’attention du processeur pendant qu’il exécute un autre travail. Le contrôleur peut ainsi prévenir qu’une touche a changé d’état. Le signal indique qu’il faut intervenir, tandis que le code de touche donne le détail de l’événement.",
      ["keyboard", "Clavier", "Code touche"],
      ["chip", "Contrôleur", "Interruption"],
      ["cpu", "Processeur"],
    ),
    sequence(
      "Pour reprendre le programme interrompu, il faut garder notamment l’adresse de l’instruction à retrouver. Le pilote, logiciel spécialisé dans le dialogue avec le matériel, collecte ensuite le code. La file conserve cet événement jusqu’à ce qu’un autre traitement puisse l’interpréter.",
      ["cpu", "Contexte sauvé", "Signal"],
      ["task", "Pilote", "Événement"],
      ["queue", "File clavier"],
    ),
    sequence(
      "Une position physique peut correspondre à des lettres différentes sur un clavier AZERTY et un clavier QWERTY. La disposition choisie et les touches comme Maj déterminent le caractère. Si tu viens de sélectionner un éditeur, c’est lui qui reçoit la frappe.",
      ["queue", "Code touche", "Disposition"],
      ["keyboard", "Clavier français", "Lettre A"],
      ["app", "Éditeur actif"],
    ),
  ],
  dma: [
    sequence(
      "Un tampon est une zone provisoire destinée à recevoir des données. Pour une lecture de 4 Kio, le pilote prépare une destination de 4 096 octets et communique au contrôleur l’adresse utilisable par le périphérique. Cette zone doit rester disponible jusqu’à la fin de l’opération.",
      ["os", "Pilote", "Adresse"],
      ["ram", "Tampon réservé", "Taille 4 Kio"],
      ["chip", "Contrôleur"],
    ),
    sequence(
      "DMA signifie accès direct à la mémoire. Une fois la commande envoyée, le contrôleur déplace les données vers la RAM. Pendant ce temps, le processeur peut exécuter un autre programme. Le lecteur doit encore attendre la confirmation avant d’utiliser le contenu du tampon.",
      ["disk", "SSD", "Bloc de 4 Kio"],
      ["chip", "Contrôleur", "Écriture DMA"],
      ["ram", "Tampon"],
    ),
    sequence(
      "Une notification de fin peut signaler une réussite ou une erreur. Le pilote vérifie donc l’état de la commande avant de rendre le tampon au programme. En cas de réussite, le lecteur redevient candidat au processeur et pourra reprendre son travail.",
      ["chip", "Contrôleur", "Fin du DMA"],
      ["os", "Pilote", "Succès"],
      ["task", "Lecteur prêt"],
    ),
  ],
  inodes: [
    sequence(
      "Un répertoire associe des noms à des numéros de fiches appelées inodes. Pour résoudre un chemin absolu, le noyau commence au sommet de cette arborescence. Il cherche uniquement le premier nom, docs, puis utilise le numéro obtenu pour poursuivre la recherche.",
      ["folder", "Racine /", "Chercher docs"],
      ["map", "Entrée docs", "Numéro 12"],
      ["folder", "Dossier 12"],
    ),
    sequence(
      "Traverser un répertoire signifie pouvoir y rechercher un nom connu. Si ce droit est accordé, le noyau cherche plan.txt parmi les entrées de docs. Le numéro 42 permet maintenant de consulter la fiche du fichier, sans parcourir les autres répertoires du disque.",
      ["folder", "Dossier 12", "Traversée"],
      ["key", "Droit accordé", "plan.txt"],
      ["file", "Inode 42"],
    ),
    sequence(
      "Le nom appartient au répertoire, tandis que l’inode décrit le fichier. Son numéro ne donne donc pas directement la position du texte sur le disque. Le système suit les indications de cette fiche pour trouver le premier bloc, puis lit les octets demandés.",
      ["file", "Inode 42", "Adresse 81"],
      ["disk", "Bloc 81", "Octets"],
      ["app", "Lecteur"],
    ),
  ],
  liens: [
    sequence(
      "Un lien physique ajoute un nom à un fichier existant. Les deux noms conduisent à la même fiche, donc aux mêmes octets. Si tu corriges un mot en écrivant dans le fichier via copie, ouvrir plan montrera aussi la correction. Une véritable duplication aurait créé un autre fichier.",
      ["file", "plan", "Même numéro", 2],
      ["file", "copie", "Même numéro"],
      ["map", "Inode commun"],
    ),
    sequence(
      "Un lien symbolique fonctionne comme une indication de chemin. En ouvrant favori, le système lit le texte plan et recommence la recherche avec ce nom. Si tu supprimes plan, le raccourci ne devine pas que le nom copie conduit encore aux bonnes données.",
      ["file", "favori", "Chemin plan"],
      ["folder", "Répertoire", "Nom absent"],
      ["stop", "Lien cassé"],
    ),
    sequence(
      "Un programme qui a déjà ouvert le fichier garde une référence vers celui-ci. La suppression du dernier nom empêche une nouvelle ouverture par ce chemin, mais le programme en cours peut continuer sa lecture. Après la dernière fermeture, les blocs peuvent redevenir disponibles.",
      ["folder", "Aucun nom", "Encore ouvert"],
      ["task", "Lecteur", "Fermeture"],
      ["disk", "Blocs libres"],
    ),
  ],
  permissions: [
    sequence(
      "Le mode 640 résume les permissions d’un fichier ordinaire en trois chiffres. Chacun décrit une catégorie d’utilisateurs. Commence à gauche pour le propriétaire. Six se décompose en quatre plus deux. Il peut consulter et changer le contenu, mais le droit d’exécution manque.",
      ["user", "Propriétaire", "Chiffre 6"],
      ["calc", "4 + 2", "Droits"],
      ["file", "Lire et écrire"],
    ),
    sequence(
      "Le système choisit la catégorie applicable avant d’interpréter les bits. Ici le collègue appartient au groupe du fichier. Le chiffre central vaut quatre, ce qui permet d’ouvrir le texte pour le consulter. Enregistrer une modification dans ce fichier demanderait le droit d’écriture.",
      ["user", "Collègue", "Membre"],
      ["key", "Groupe · 4", "Lecture"],
      ["file", "Document"],
    ),
    sequence(
      "Pour une personne extérieure au groupe, seul le dernier chiffre s’applique dans cet exemple. Zéro ne contient aucun des trois droits. Même si cette personne connaît le nom exact du document, une tentative de lecture ordinaire est refusée.",
      ["user", "Visiteur", "Autres"],
      ["lock", "Droits · 0", "Refus"],
      ["stop", "Accès fermé"],
    ),
  ],
  privileges: [
    sequence(
      "Le principe du moindre privilège consiste à accorder au service les seules actions nécessaires à sa mission. Pour afficher une page, il doit atteindre le fichier et en lire le texte. Les modifications du site peuvent rester réservées à un compte de publication distinct.",
      ["task", "Serveur", "Traversée"],
      ["folder", "Site", "Lecture"],
      ["file", "Page HTML"],
    ),
    sequence(
      "Un journal conserve la trace des événements, comme une page demandée et l’heure de visite. En confiant le fichier à un autre service, le serveur peut transmettre un nouvel événement sans ouvrir lui-même l’historique en écriture. Une erreur de sa part risque moins d’effacer les entrées précédentes.",
      ["task", "Serveur", "Événement"],
      ["queue", "Collecteur", "Ajout"],
      ["file", "Journal"],
    ),
    sequence(
      "Imagine qu’un réglage erroné fasse pointer une page vers un dossier privé. Le système contrôle les droits du compte qui exécute le serveur. Si ce compte ne peut pas traverser le dossier, il ne peut pas lire le document et l’envoyer au visiteur.",
      ["task", "Serveur", "Chemin privé"],
      ["lock", "Dossier protégé", "Refus"],
      ["stop", "Secret préservé"],
    ),
  ],
  "machines-virtuelles": [
    sequence(
      "Une machine virtuelle est un ordinateur simulé par logiciel dans lequel on installe un système invité. L’hyperviseur organise l’accès aux ressources réelles. Quand le noyau invité écrit sur son disque virtuel, cette opération peut aboutir à une écriture dans un fichier de l’hôte.",
      ["os", "Invité A", "Écriture"],
      ["vm", "Disque virtuel", "Traduction"],
      ["disk", "Stockage hôte"],
    ),
    sequence(
      "Deux invités peuvent utiliser le même numéro de page sans toucher aux mêmes octets. Une première traduction donne une adresse physique du point de vue de B. Une seconde correspondance, contrôlée par l’hyperviseur, détermine quelle zone de RAM réelle appartient à B.",
      ["vm", "Invité B", "Adresse de B"],
      ["map", "Hyperviseur", "Cadre de B"],
      ["ram", "RAM physique"],
    ),
    sequence(
      "L’hôte est le système qui fournit les ressources aux invités. Si tu réserves six des huit gibioctets aux deux machines, il en reste deux pour l’hôte, les outils de virtualisation et les autres programmes. Avant de démarrer un troisième invité, vérifie ce que ces composants consomment déjà.",
      ["ram", "Total · 8 Gio", "Réserver 6"],
      ["vm", "Invités A et B", "Reste 2 Gio"],
      ["os", "Budget hôte"],
    ),
  ],
  conteneurs: [
    sequence(
      "Un conteneur regroupe des processus auxquels le noyau fournit une vue isolée du système. Un espace de noms détermine notamment les identifiants visibles. Le même serveur peut porter le numéro 1 à l’intérieur et le numéro 812 sur l’hôte. Il s’agit toujours d’un seul processus.",
      ["box", "Serveur web", "PID 1"],
      ["map", "Espace de noms", "PID 812"],
      ["os", "Vue de l’hôte"],
    ),
    sequence(
      "Un groupe de contrôle permet de compter et de limiter les ressources d’un ensemble de processus. Une limite est un plafond, pas une réservation. Si le serveur web n’utilise que 100 Mio, sa limite de 512 Mio ne signifie pas que toute cette mémoire est déjà occupée.",
      ["box", "Web", "512 Mio", 2],
      ["box", "API", "1 Gio", 2],
      ["ram", "Plafonds RAM"],
    ),
    sequence(
      "Les bibliothèques font partie des fichiers fournis à chaque application. Deux versions peuvent donc coexister. Pour ouvrir un fichier ou créer une connexion, les deux programmes sollicitent toutefois le noyau de l’hôte. Une machine virtuelle, elle, démarre son propre noyau invité.",
      ["box", "Web", "Ouverture", 2],
      ["box", "API", "Connexion"],
      ["os", "Noyau Linux"],
    ),
  ],
  lecture: [
    sequence(
      "Une lecture relie plusieurs mécanismes déjà rencontrés. Le descripteur identifie le fichier ouvert, le tampon indique où écrire et la taille fixe le maximum à transférer. Le noyau vérifie ces informations avant de chercher le bloc. Une erreur à ce stade peut éviter toute demande au disque.",
      ["app", "Application", "read"],
      ["os", "Noyau", "Contrôle"],
      ["ram", "Tampon"],
    ),
    sequence(
      "Le cache conserve en RAM des données déjà lues pour accélérer les demandes suivantes. Pour une même page, une seconde lecture peut ainsi éviter le disque. Ici la première recherche échoue. Le noyau confie la lecture au pilote et peut suspendre le lecteur en attendant.",
      ["os", "Noyau", "Page ?"],
      ["ram", "Cache", "Absente"],
      ["disk", "Lecture SSD"],
    ),
    sequence(
      "Le transfert a rempli la page en mémoire. Le noyau peut désormais y prélever les octets demandés et les copier vers le tampon de l’application. Lorsqu’elle reprend son exécution, celle-ci reçoit aussi le nombre d’octets effectivement lus. La page peut rester disponible pour une prochaine lecture.",
      ["disk", "Contrôleur", "DMA"],
      ["ram", "Page en cache", "Copie"],
      ["app", "Lecteur"],
    ),
  ],
  diagnostic: [
    sequence(
      "Pour diagnostiquer une lenteur, distingue le temps écoulé du temps réellement passé sur le processeur. Le travail est ici coupé en deux par la lecture. Additionne seulement la préparation et le traitement final pour mesurer la demande de calcul de cette requête.",
      ["cpu", "Préparation", "2 ms"],
      ["disk", "Lecture", "Puis 3 ms"],
      ["cpu", "Fin du calcul"],
    ),
    sequence(
      "Au début de l’attente, le thread ne pourrait pas continuer même si le processeur était libre. Dès que les données arrivent, il est prêt, mais un autre travail occupe le cœur. Ces deux attentes ont des causes différentes. Accélérer le SSD agit seulement sur la première.",
      ["disk", "Blocage · 2 ms", "8 ms"],
      ["queue", "Prêt · 10 ms", "4 ms"],
      ["cpu", "Reprise · 14 ms"],
    ),
    sequence(
      "Recompose le délai de départ en additionnant cinq millisecondes de calcul et douze d’attente. Si la page est déjà en mémoire, on retire uniquement les huit millisecondes liées au SSD. Les quatre millisecondes passées dans la file restent présentes dans cette estimation.",
      ["clock", "Total · 17 ms", "Cache utilisé"],
      ["calc", "17 − 8", "5 + 4 ms"],
      ["check", "Total · 9 ms"],
    ),
  ],
  allocation: [
    sequence(
      "Le système réserve l’espace par unités entières appelées blocs. Ici trois blocs ne suffisent que pour douze kibioctets. Il faut ouvrir un quatrième bloc pour les deux derniers. L’espace inutilisé à l’intérieur de ce bloc s’appelle la fragmentation interne.",
      ["image", "Photo · 14 Kio", "12 Kio"],
      ["disk", "Trois blocs", "Reste 2 Kio"],
      ["page", "Bloc à moitié plein"],
    ),
    sequence(
      "Des blocs contigus se suivent physiquement dans ce modèle. Le premier se trouve à l’adresse 2 et son décalage vaut zéro. Le troisième a donc un décalage de deux et se situe à l’adresse 4. Si le bloc 6 est occupé, agrandir le fichier devient plus difficile.",
      ["folder", "Départ · 2", "Troisième"],
      ["calc", "2 + 2", "Adresse 4"],
      ["disk", "Bloc 4"],
    ),
    sequence(
      "Suis les adresses dans l’ordre indiqué plutôt que dans l’ordre numérique. Le bloc 14 renvoie vers 5, pourtant situé plus tôt sur le disque. Cette souplesse permet d’utiliser des espaces dispersés. En contrepartie, pour trouver le quatrième bloc, il faut connaître les trois liens précédents.",
      ["page", "Bloc 2", "Suivant 9"],
      ["page", "Bloc 9", "Suivant 14"],
      ["page", "Bloc 14", "Suivant 5"],
      ["page", "Bloc 5 · fin"],
    ),
    sequence(
      "La FAT regroupe les indications de parcours dans une table séparée. Si cette table est en mémoire, on peut suivre les liens sans lire chaque bloc de la photo. Le parcours reste séquentiel, car la valeur d’une case donne le numéro de la prochaine case à consulter.",
      ["map", "Case 2", "Valeur 9"],
      ["map", "Case 9", "Valeur 14"],
      ["map", "Case 14", "Valeur 5"],
      ["map", "Case 5 · fin"],
    ),
    sequence(
      "Un index ressemble à une liste d’adresses rangées dans l’ordre du fichier. Pour afficher la troisième partie de la photo, on consulte directement la troisième entrée. On évite ainsi de suivre les liens des blocs 2 et 9. L’index prend lui-même de la place qu’il faut prévoir.",
      ["image", "Partie 3", "Entrée 3"],
      ["map", "Index", "Adresse 14"],
      ["disk", "Bloc 14"],
    ),
    sequence(
      "Un bit ne prend que deux valeurs. Il suffit donc d’un bit par bloc pour répondre à la question « est-il disponible ? ». En comptant les zéros, on trouve neuf emplacements libres. Ce total ne garantit toutefois pas que neuf blocs voisins soient disponibles.",
      ["map", "16 positions", "4 + 2 + 1"],
      ["calc", "7 occupées", "16 − 7"],
      ["disk", "9 blocs libres"],
    ),
    sequence(
      "Pars de l’action que l’utilisateur répète le plus souvent. Regarder un film demande de lire de longues suites de données, tandis que sauter à une page précise exige de retrouver immédiatement une position. Une même organisation peut donc être efficace pour le premier usage et coûteuse pour le second.",
      ["image", "Vidéo", "À la suite", 2],
      ["file", "Document", "Accès direct", 3],
      ["disk", "Blocs voisins"],
      ["map", "Index"],
    ),
  ],
};
