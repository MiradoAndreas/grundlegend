// Each diagram follows the three entries in its lesson's reference table.
export const content = [];
function lesson(chapter, slug, title, intro, diagram, table, ...parts) {
  const [headers, ...rows] = table.split(";").map((row) => row.split("|"));
  const labels = rows.map((row) => row[0]);
  const objectives = parts.slice(0, 3).map((part) => part[0]);
  const steps = parts.map(([goal, body, note, custom, objective], i) => {
    const [head, ...data] = custom
      ? custom.split(";").map((row) => row.split("|"))
      : [headers, ...rows];
    return {
      position: i + 1,
      title: goal,
      body,
      note,
      headers: head,
      rows: data,
      objective: objective ?? i,
    };
  });
  content.push({
    chapter,
    slug,
    title,
    intro,
    diagram,
    labels,
    objectives,
    steps,
    minutes: steps.length + 1,
  });
}
lesson(
  1,
  "demarrage",
  "Du démarrage au bureau",
  "Que se passe-t-il entre le bouton de mise sous tension et le premier écran de connexion ?",
  "chain",
  "Acteur|Charge|En mémoire;UEFI|Chargeur|Programme;Chargeur|Noyau|Code système;Noyau|Services|Processus",
  [
    "Repérer le premier programme",
    "À la mise sous tension, le processeur exécute le micrologiciel UEFI. Celui-ci initialise le matériel et cherche une entrée de démarrage.",
    "Une clé USB peut passer avant le SSD.",
  ],
  [
    "Charger le noyau",
    "Le chargeur lit le noyau depuis la partition de démarrage et le place en mémoire. Il lui indique où trouver le système de fichiers initial.",
    "GRUB peut proposer deux versions de Linux.",
  ],
  [
    "Lancer les services",
    "Le noyau initialise la mémoire et les pilotes puis crée le premier processus utilisateur. Celui-ci démarre les services et l’écran de connexion.",
    "Sous Linux, ce premier processus porte le PID 1.",
  ],
);
lesson(
  1,
  "appels-systeme",
  "Les appels système",
  "Comment un éditeur lit-il un fichier sans piloter lui-même le disque ?",
  "stack",
  "Couche|Demande|Résultat;Éditeur|read|Texte;Noyau|Contrôle|Accès validé;Pilote|Lecture|Bloc",
  [
    "Formuler une demande",
    "L’éditeur demande 100 octets sur un descripteur déjà ouvert. Une instruction spéciale fait passer le processeur en mode noyau.",
    "Le nombre demandé fixe une limite.",
  ],
  [
    "Vérifier les droits",
    "Le noyau vérifie le descripteur, le mode de lecture et la zone mémoire de destination avant de copier quoi que ce soit.",
    "Un fichier ouvert en écriture seule ne convient pas.",
  ],
  [
    "Interpréter le retour",
    "Si les données manquent en cache, le pilote obtient le bloc. À 32 octets de la fin du fichier, read peut rendre seulement 32 octets.",
    "La lecture suivante renvoie 0 en fin de fichier.",
  ],
);
lesson(
  2,
  "etats",
  "Les états d’un processus",
  "Pourquoi un téléchargement en cours peut-il ne consommer aucun temps CPU ?",
  "cycle",
  "État|Durée|Événement;Prêt|2 ms|Admission;Actif|3 ms|Calcul;Bloqué|8 ms|Réseau",
  [
    "Entrer dans la file",
    "Un processus à un seul thread est prêt lorsque ses données sont disponibles. Si le cœur est occupé, il attend ici 2 ms.",
    "Attendre un cœur ne consomme pas de temps CPU.",
  ],
  [
    "Prendre le processeur",
    "L’ordonnanceur sélectionne la tâche et restaure ses registres. Elle calcule de 2 à 5 ms puis demande un paquet absent.",
    "Le temps CPU vaut 5 − 2 = 3 ms.",
  ],
  [
    "Comprendre le réveil",
    "Pendant les 8 ms de blocage, un autre processus peut utiliser le cœur. À 13 ms, le paquet arrive et le lecteur redevient prêt.",
    "Le réveil ne garantit pas une reprise immédiate.",
  ],
);
lesson(
  2,
  "threads",
  "Threads et mémoire partagée",
  "Comment le navigateur garde-t-il une interface fluide pendant le chargement d’une image ?",
  "merge",
  "Zone|Accès|Contenu;Pile A|Interface|Coordonnées;Pile B|Décodage|Indice;Tas|Partagé|Pixels",
  [
    "Séparer les piles",
    "Le thread A traite un clic. Sa pile conserve les coordonnées et les adresses de retour des fonctions de l’interface.",
    "Une pile appartient à un fil d’exécution.",
  ],
  [
    "Décoder en parallèle",
    "B décompresse une image et conserve son indice de ligne sur sa propre pile. Sur deux cœurs, A et B peuvent avancer simultanément.",
    "Sur un cœur, ils alternent.",
  ],
  [
    "Partager le résultat",
    "Les pixels résident dans le tas du processus. B signale que le tampon est prêt avant que A ne l’affiche, pour éviter une image partielle.",
    "Partager une adresse impose de coordonner les accès.",
  ],
);
lesson(
  3,
  "bases",
  "Bases de l’ordonnancement",
  "Comment mesurer l’attente d’une tâche et son temps de réponse ?",
  "chain",
  "Repère|Instant|État;Arrivée|2 ms|Prête;Début|5 ms|Active;Fin|9 ms|Terminée",
  [
    "Situer l’arrivée",
    "La tâche arrive à 2 ms. Le processeur termine un autre travail avant de la sélectionner à 5 ms.",
    "L’origine du chronomètre est commune à toutes les tâches.",
  ],
  [
    "Mesurer la réponse",
    "Le délai de réponse se termine à la première exécution. La tâche a attendu 5 − 2 = 3 ms avant de commencer.",
    "Ici, le calcul dure ensuite 4 ms sans interruption.",
  ],
  [
    "Calculer le séjour",
    "Le séjour inclut l’attente et le calcul. Entre l’arrivée à 2 ms et la sortie à 9 ms, 7 ms se sont écoulées.",
    "Séjour = 3 ms d’attente + 4 ms de calcul.",
  ],
);
lesson(
  3,
  "fcfs-sjf-srtf",
  "FCFS, SJF et SRTF",
  "Une tâche courte doit-elle attendre la fin d’un long calcul ?",
  "fcfs",
  "Tâche|Arrivée|Calcul;P1|0 ms|7 ms;P2|0 ms|4 ms;P3|1 ms|1 ms",
  [
    "Respecter l’ordre d’arrivée",
    "Avec FCFS, P1 arrive juste avant P2 à 0 ms. P1 garde le cœur 7 ms, puis P2 l’occupe 4 ms. P3 démarre à 11 ms.",
    "P3 attend 10 ms pour 1 ms de calcul.",
  ],
  [
    "Choisir le travail court",
    "SJF compare les durées estimées des tâches prêtes. P2 démarre avant P1. À 4 ms, P3 est la plus courte et passe devant P1.",
    "SJF sans préemption laisse P2 finir.",
  ],
  [
    "Interrompre une tâche",
    "Avec SRTF, à 1 ms il reste 3 ms à P2. P3 ne demande que 1 ms. P2 est suspendue et reprend à 2 ms.",
    "SRTF compare les durées restantes.",
  ],
);
lesson(
  3,
  "tourniquet",
  "Tourniquet et priorité",
  "Comment garantir des tours de processeur réguliers à plusieurs tâches ?",
  "cycle",
  "Tour|Intervalle|Reste;A|0 à 2 ms|3 ms;B|2 à 4 ms|0 ms;A (retour)|4 à 6 ms|1 ms",
  [
    "Fixer le quantum",
    "A demande 5 ms et B seulement 2 ms. Le tourniquet fixe une durée maximale de 2 ms par passage sur le cœur.",
    "A retourne en queue après son premier tour.",
  ],
  [
    "Faire tourner la file",
    "B utilise ses 2 ms et quitte la file. A reprend à 4 ms. Seule en lice, elle peut enchaîner deux tours jusqu’à 7 ms.",
    "Un changement de contexte a aussi un coût.",
  ],
  [
    "Combiner les priorités",
    "Si A et B ont la même priorité, le tourniquet les départage. Avec priorité stricte, une tâche plus importante peut passer avant les deux.",
    "Des arrivées prioritaires continues peuvent affamer A.",
  ],
);
lesson(
  3,
  "files-multiniveaux",
  "Files multiniveaux à rétroaction",
  "Comment répartir le temps du processeur entre les tâches rapides et celles qui demandent plus de calcul ?",
  "files",
  "File|Priorité|Durée du tour;Q0|Haute|2 ms;Q1|Moyenne|4 ms;Q2|Basse|Jusqu’à la fin",
  [
    "Repérer la file prioritaire",
    "Le processeur choisit la première tâche de la file non vide la plus prioritaire. Ici, P3 passe avant P2 et P1.",
    "FCFS = premier arrivé, premier servi.",
  ],
  [
    "Suivre une tâche entre les files",
    "P3 demande 5 ms et reçoit 2 ms en Q0. Elle épuise son tour et rejoint la fin de Q1, derrière P2.",
    "Le calcul reprend là où il s’est arrêté.",
    "Tâche|File|Reste;P3|Q1|3 ms;P2|Q1|4 ms;P1|Q2|8 ms",
  ],
  [
    "Expliquer le regain de priorité",
    "Si Q0 reste occupée, P1 peut attendre indéfiniment. À intervalles réguliers, le système remonte toutes les tâches prêtes dans Q0.",
    "Cette règle limite la famine.",
    undefined,
    2,
  ],
  [
    "Servir deux tâches en Q1",
    "Sans nouvelle arrivée ni remontée, P2 utilise 4 ms, puis P3 finit en 3 ms. P3 rend le cœur avant la fin du quantum.",
    "P1 peut démarrer à 9 ms.",
    "Tâche|Début|Fin;P3|0 ms|2 ms;P2|2 ms|6 ms;P3|6 ms|9 ms",
    1,
  ],
  [
    "Accueillir une tâche courte",
    "À 10 ms, P4 arrive en Q0. La politique préemptive suspend P1 en Q2. P4 a besoin de 1 ms et termine à 11 ms.",
    "P1 a encore 7 ms de travail.",
    "Instant|CPU|File;9 ms|P1|Q2;10 ms|P4|Q0;11 ms|P1|Q2",
    1,
  ],
  [
    "Remonter les tâches prêtes",
    "À 12 ms, P1 a consommé 2 ms au total. Un regain périodique la replace dans Q0. Il lui reste 6 ms, bien que son nouveau tour dure 2 ms.",
    "Changer de priorité ne supprime aucun calcul.",
    "Instant|File|Reste;11 ms|Q2|7 ms;12 ms|Q0|6 ms;14 ms|Q1|4 ms",
    2,
  ],
  [
    "Faire le bilan",
    "P1 termine ses 4 dernières millisecondes en Q1. Le cœur a fourni 5 + 4 + 8 + 1 = 18 ms sans temps mort ni coût de commutation.",
    "P4 a fini en 1 ms malgré le long calcul de P1.",
    "File|Temps CPU|Tâches;Q0|5 ms|P3, P4, P1;Q1|11 ms|P2, P3, P1;Q2|2 ms|P1",
    2,
  ],
);
Object.assign(content.at(-1).steps[0], {
  title: "Quelle tâche passe en premier ?",
});
lesson(
  3,
  "multicoeur",
  "Ordonnancement multicœur",
  "Quand faut-il déplacer une tâche vers un autre cœur ?",
  "split",
  "Charge|Avant|Après;Cœur 1|12 ms|8 ms;Cœur 2|4 ms|8 ms;Durée|12 ms|8 ms",
  [
    "Comparer les files",
    "Trois tâches de 4 ms attendent sur le premier cœur. Une seule attend sur le second. Sans redistribution, le second reste libre 8 ms.",
    "Le dernier cœur à finir détermine la durée totale.",
  ],
  [
    "Rééquilibrer la charge",
    "Déplacer une tâche de 4 ms vers le second cœur donne deux tâches par cœur. Le temps total de calcul reste de 16 ms.",
    "Le temps écoulé passe à 8 ms.",
  ],
  [
    "Tenir compte du cache",
    "Le nouveau cœur doit parfois recharger les données de la tâche. Avec 1 ms de surcoût, il termine à 9 ms au lieu de 8 ms.",
    "Conserver une tâche sur un cœur favorise l’affinité de cache.",
  ],
);
lesson(
  4,
  "mutex",
  "Accès concurrents et mutex",
  "Comment deux incréments peuvent-ils n’en produire qu’un ?",
  "merge",
  "Opération|Thread A|Thread B;Lecture|7|7;Calcul|7 + 1|7 + 1;Écriture|8|8",
  [
    "Décomposer un incrément",
    "Une addition sur une variable partagée commence par une lecture. Avant que A écrive, B lit aussi 7.",
    "Chaque thread calcule avec sa copie.",
  ],
  [
    "Repérer la mise à jour perdue",
    "Les deux calculs produisent 8. B écrase le résultat de A avec la même valeur, au lieu de produire 9.",
    "Protéger seulement l’écriture ne suffit pas.",
  ],
  [
    "Protéger la section critique",
    "A prend le mutex avant la lecture et le libère après l’écriture. B lit alors 8 et écrit 9.",
    "Tous les accès concurrents doivent respecter le verrou.",
    "Phase|Thread A|Thread B;Entrée|Verrou|Attend;Sortie|Écrit 8|Lit 8;Fin|Libre|Écrit 9",
  ],
);
lesson(
  4,
  "interblocage",
  "Les interblocages",
  "Pourquoi deux programmes qui détiennent chacun un verrou peuvent-ils rester figés ?",
  "cycle",
  "Thread|Détient|Attend;Alice|A|B;Bob|B|A;Cycle|A → B|B → A",
  [
    "Identifier les ressources",
    "Alice réserve le scanner A. Bob réserve l’imprimante B. Les deux périphériques exigent un accès exclusif.",
    "Chaque personne conserve sa première réservation.",
  ],
  [
    "Tracer le cycle",
    "Alice demande B et Bob demande A. Chacun attend la libération d’une ressource que l’autre refuse de rendre avant la fin.",
    "Ajouter du temps CPU ne brise pas le cycle.",
  ],
  [
    "Imposer un ordre",
    "Si tout le monde réserve A avant B, Bob attend A sans détenir B. Alice peut donc obtenir B, puis libérer les deux.",
    "Le même ordre doit être utilisé partout.",
  ],
);
lesson(
  5,
  "pagination",
  "Pages et cadres mémoire",
  "Où se trouve l’octet situé à l’adresse virtuelle 5 000 ?",
  "chain",
  "Page|Adresse virtuelle|Cadre;Page 0|0 à 4 095|3;Page 1|4 096 à 8 191|6;Page 2|8 192 à 12 287|1",
  [
    "Découper une adresse",
    "Chaque page contient 4 096 octets. La division entière de 5 000 par 4 096 donne la page 1, car la première porte le numéro 0.",
    "Le reste vaut 904 octets.",
  ],
  [
    "Consulter la table",
    "L’entrée de la page 1 contient le cadre physique 6. La MMU vérifie la présence de la page et les droits demandés.",
    "Le TLB mémorise des traductions récentes.",
  ],
  [
    "Retrouver l’octet",
    "Le cadre 6 débute à 6 × 4 096 = 24 576. Le déplacement reste identique. L’adresse physique vaut donc 25 480.",
    "Deux pages voisines peuvent occuper des cadres éloignés.",
  ],
);
lesson(
  5,
  "defaut-de-page",
  "Le défaut de page",
  "Que fait le noyau quand une page valide manque en mémoire vive ?",
  "cycle",
  "Phase|Page 2|Cadre 4;Défaut|Absente|Page 7;Chargement|En lecture|Réservé;Reprise|Présente|Page 2",
  [
    "Détecter une absence",
    "Le processeur tente de lire la page 2. L’entrée indique qu’elle est absente. Le noyau vérifie que l’adresse appartient à une région autorisée.",
    "Une adresse interdite entraîne une erreur différente.",
  ],
  [
    "Libérer un cadre",
    "La mémoire est pleine. La page 7 est choisie comme victime. Si elle a été modifiée, il faut préserver son contenu avant de réutiliser le cadre 4.",
    "Une copie propre déjà sur disque peut être écartée.",
  ],
  [
    "Relancer l’instruction",
    "Le noyau charge la page 2, actualise les traductions et réveille le thread. La même lecture peut alors réussir.",
    "Trop de remplacements successifs ralentissent le système.",
  ],
);
lesson(
  6,
  "interruptions",
  "Pilotes et interruptions",
  "Comment une frappe au clavier atteint-elle une application ?",
  "chain",
  "Source|Action|Destination;Clavier|Événement|Contrôleur;Pilote|Décodage|File;Fenêtre|Lecture|Éditeur",
  [
    "Recevoir un événement",
    "À la pression d’une touche, le contrôleur rend un code disponible. Une interruption signale au processeur qu’un événement est à traiter.",
    "La scrutation, elle, consulte régulièrement le contrôleur.",
  ],
  [
    "Traiter le signal",
    "Le noyau sauvegarde le contexte nécessaire. Le pilote récupère l’événement et le place dans une file pour limiter la durée de l’interruption.",
    "Un traitement plus long peut être différé.",
  ],
  [
    "Acheminer la frappe",
    "Le système graphique associe la touche à la disposition du clavier et transmet l’événement à la fenêtre active.",
    "Avec Maj enfoncée, la même touche peut donner une majuscule.",
  ],
);
lesson(
  6,
  "dma",
  "Transferts par DMA",
  "Comment lire un bloc de 4 Kio pendant que le processeur travaille ailleurs ?",
  "split",
  "Acteur|Rôle|Volume;CPU|Prépare|1 commande;SSD|Transfère|4 096 octets;RAM|Reçoit|1 bloc",
  [
    "Préparer le tampon",
    "Le pilote réserve une zone mémoire accessible au contrôleur, précise sa longueur et lui soumet une commande de lecture.",
    "4 Kio correspondent à 4 096 octets.",
  ],
  [
    "Transférer le bloc",
    "Grâce à l’accès direct à la mémoire, le contrôleur écrit dans le tampon sans exiger une instruction du CPU pour chaque octet.",
    "Une autre tâche peut occuper le cœur.",
  ],
  [
    "Terminer la lecture",
    "Le contrôleur signale la fin. Le pilote vérifie le résultat, rend les données disponibles et réveille le lecteur.",
    "Le DMA transporte les données. L’interruption annonce la fin.",
  ],
);
lesson(
  7,
  "inodes",
  "Du chemin à l’inode",
  "Comment le système trouve-t-il /docs/plan.txt sur un disque ?",
  "chain",
  "Objet|Recherche|Inode;Racine|docs|12;docs|plan.txt|42;Fichier|Bloc 81|42",
  [
    "Partir de la racine",
    "Le premier caractère / désigne la racine. Le noyau y cherche l’entrée docs, qui fournit le numéro 12.",
    "Un répertoire associe chaque nom à un inode.",
  ],
  [
    "Traverser le répertoire",
    "Après contrôle du droit de traversée, le système consulte le répertoire 12. L’entrée plan.txt pointe vers l’inode 42.",
    "Le nom est conservé dans le répertoire.",
  ],
  [
    "Localiser les données",
    "L’inode 42 décrit la taille, les droits et la localisation des données. Ici, les premiers octets se trouvent dans le bloc 81.",
    "Une ouverture réussie rend un descripteur au programme.",
  ],
);
lesson(
  7,
  "liens",
  "Liens physiques et suppression",
  "Pourquoi supprimer un fichier ne libère-t-il pas toujours sa place ?",
  "merge",
  "Nom|Cible|Nature;plan|Inode 42|Lien physique;copie|Inode 42|Lien physique;favori|plan|Symbolique",
  [
    "Créer un second nom",
    "Un lien physique appelé copie pointe vers le même inode que plan. Une écriture via copie change donc aussi le contenu lu via plan.",
    "Les deux noms ne doublent pas la taille des données.",
  ],
  [
    "Distinguer un raccourci",
    "Le lien symbolique favori contient le chemin plan. Si plan disparaît, favori ne fonctionne plus, même si copie existe encore.",
    "Un chemin peut devenir invalide.",
  ],
  [
    "Libérer les blocs",
    "Après suppression des deux liens physiques, le noyau conserve les données tant qu’un processus garde le fichier ouvert.",
    "Le dernier descripteur fermé permet alors de libérer les blocs.",
  ],
);
lesson(
  8,
  "permissions",
  "Lire les permissions Unix",
  "Comment lire un mode 640 et prévoir qui peut modifier le fichier ?",
  "split",
  "Classe|Calcul|Droits;Propriétaire|4 + 2|rw−;Groupe|4|r−−;Autres|0|−−−",
  [
    "Décoder les chiffres",
    "Chaque chiffre additionne lecture (4), écriture (2) et exécution (1). Le premier chiffre 6 donne deux droits au propriétaire.",
    "Pour un fichier ordinaire, 6 ne permet pas l’exécution directe.",
  ],
  [
    "Choisir la classe",
    "Un collègue membre du groupe, sans être propriétaire, reçoit les droits du deuxième chiffre. Il peut lire le document.",
    "Le groupe ne peut pas modifier le contenu.",
  ],
  [
    "Limiter la diffusion",
    "Le dernier chiffre vaut zéro. Sans autre règle d’accès, les personnes hors du groupe ne peuvent pas lire le fichier.",
    "Le mode 600 réserverait aussi la lecture au propriétaire.",
  ],
);
lesson(
  8,
  "privileges",
  "Le moindre privilège",
  "Quels accès donner à un serveur qui publie des documents ?",
  "stack",
  "Zone|Service|Besoin;Pages|Lecture|Publier;Journal|Ajout|Tracer;Secrets|Aucun|Isoler",
  [
    "Lister les besoins",
    "Un serveur statique doit lire ses pages et traverser leur dossier. Lui donner le droit de modifier les documents serait superflu.",
    "Sur un répertoire, x autorise la traversée.",
  ],
  [
    "Séparer les écritures",
    "Le service remet ses événements à un collecteur de journaux. Il peut ajouter une ligne sans pouvoir réécrire les anciennes.",
    "Un compte dédié facilite cette séparation.",
  ],
  [
    "Réduire les conséquences",
    "Les secrets d’administration restent dans un dossier inaccessible au service. Même une erreur de chemin ne devrait pas les exposer.",
    "Vérifier les droits effectifs avec le compte du service.",
  ],
);
lesson(
  9,
  "machines-virtuelles",
  "Machines virtuelles",
  "Comment démarrer deux systèmes sur le même ordinateur ?",
  "merge",
  "Composant|Mémoire|Noyau;VM A|2 Gio|Linux;VM B|4 Gio|FreeBSD;Hôte|8 Gio|Hyperviseur",
  [
    "Créer le matériel virtuel",
    "L’hyperviseur présente un disque et des processeurs virtuels à la machine A. Son noyau installe ses propres pilotes virtuels.",
    "Le disque virtuel peut être un fichier sur l’hôte.",
  ],
  [
    "Isoler les invités",
    "B démarre avec son propre noyau et ses tables de pages. L’hyperviseur contrôle la traduction vers la mémoire physique.",
    "Un redémarrage de B ne redémarre pas A.",
  ],
  [
    "Partager les capacités",
    "Sur 8 Gio physiques, les deux invités se voient attribuer 6 Gio au total. Il faut aussi prévoir la consommation de l’hôte.",
    "Il reste ici 2 Gio avant les surcoûts.",
  ],
);
lesson(
  9,
  "conteneurs",
  "Les conteneurs Linux",
  "Comment isoler des applications tout en partageant un noyau ?",
  "merge",
  "Couche|Vue|Limite;Web|PID 1|512 Mio;API|PID 1|1 Gio;Noyau|Tous les PID|Machine",
  [
    "Isoler les identifiants",
    "Le serveur web peut être le premier processus de son espace de noms. Il y apparaît comme PID 1, avec un autre numéro sur l’hôte.",
    "Deux espaces distincts peuvent chacun avoir un PID 1.",
  ],
  [
    "Limiter les ressources",
    "Un groupe de contrôle limite la mémoire de l’API à 1 Gio. Celui du serveur web fixe une limite indépendante de 512 Mio.",
    "Les espaces de noms règlent la visibilité, les cgroups la consommation.",
  ],
  [
    "Identifier le noyau commun",
    "Web et API peuvent embarquer des bibliothèques différentes. Leurs appels système arrivent cependant au même noyau Linux.",
    "Tester un autre noyau nécessite une autre solution, comme une VM.",
  ],
);
lesson(
  10,
  "lecture",
  "Une lecture de bout en bout",
  "Comment une demande de lecture traverse-t-elle les couches du système ?",
  "chain",
  "Étape|Action|Suite;Processus|read|Noyau;Cache|Absence|Pilote;Disque|DMA|Réveil",
  [
    "Entrer dans le noyau",
    "L’application possède déjà un descripteur. Elle demande un bloc. Le noyau vérifie le mode d’ouverture et la mémoire de destination.",
    "La position de lecture indique le bloc recherché.",
  ],
  [
    "Chercher la page",
    "Si la page se trouve en cache, les données peuvent être copiées immédiatement. Ici, son absence impose une requête au pilote.",
    "Le lecteur se bloque et un autre thread peut avancer.",
  ],
  [
    "Rendre le résultat",
    "Après le transfert DMA, le pilote signale la fin de lecture. Le noyau marque la page disponible puis réveille le lecteur.",
    "Une deuxième lecture du même bloc peut profiter du cache.",
  ],
);
lesson(
  10,
  "diagnostic",
  "Analyser un ralentissement",
  "Comment expliquer 17 ms de délai pour seulement 5 ms de calcul ?",
  "chain",
  "État|Durée|Cumul;Calcul|2 ms|2 ms;Attente SSD|8 ms|10 ms;File prête|4 ms|14 ms",
  [
    "Mesurer le calcul",
    "Une requête prépare ses données pendant 2 ms puis déclenche une lecture. Après cette lecture, le traitement final demandera 3 ms.",
    "Le total CPU sera de 2 + 3 = 5 ms.",
  ],
  [
    "Séparer les attentes",
    "Le SSD répond en 8 ms. Une fois réveillé, le thread attend encore 4 ms dans la file des prêts avant de retrouver un cœur.",
    "Les 12 ms d’attente ont deux causes distinctes.",
  ],
  [
    "Cibler le bon délai",
    "Le calcul final finit à 17 ms. Si le cache élimine les 8 ms de lecture sans modifier le reste, le séjour descend à 9 ms.",
    "Une mesure par état aide à choisir la bonne optimisation.",
    "Scénario|CPU|Séjour;Initial|5 ms|17 ms;Cache|5 ms|9 ms;Sans file|5 ms|13 ms",
  ],
);

lesson(
  7,
  "allocation",
  "Allouer les blocs",
  "Comment retrouver une photo dispersée sur un disque ?",
  "blocks",
  "Fichier|Taille|Blocs;Photo|14 Kio|4;Notes|6 Kio|2;Plan|4 Kio|1",
  [
    "Découper un fichier",
    "Chaque case représente un bloc de 4 Kio. Pour stocker une photo de 14 Kio, on remplit trois blocs puis la moitié du quatrième. Les 2 Kio restants dans ce bloc sont réservés à la photo.",
    "On arrondit toujours au bloc supérieur pour un fichier non vide stocké dans des blocs entiers.",
  ],
  [
    "Comparer les placements",
    "En allocation contiguë, la photo occupe les blocs 2 à 5. Le répertoire conserve le début et la longueur. Pour lire le troisième bloc, on ajoute deux au départ.",
    "Si le bloc 6 est déjà pris, agrandir la photo peut imposer de la déplacer.",
    "Rang|Calcul|Bloc;Premier|2 + 0|2;Troisième|2 + 2|4;Dernier|2 + 3|5",
  ],
  [
    "Suivre les références",
    "En allocation chaînée, chaque bloc indique le suivant. En partant de 2, on lit 9 puis 14 et enfin 5. La photo peut grandir dans un trou libre, mais atteindre la fin oblige à suivre tous les liens.",
    "Un pointeur endommagé peut rendre la suite inaccessible. On néglige ici la place des pointeurs.",
    "Bloc|Suivant;2|9;9|14;14|5;5|Fin",
  ],
  [
    "Déplacer les liens dans la FAT",
    "La table d’allocation des fichiers (FAT) contient une entrée par unité d’allocation. La case 2 contient 9. On consulte alors la case 9, qui contient 14. Les données restent à leur place.",
    "Avec la table en mémoire, on suit les liens sans lire chaque bloc de données. Il faut toujours parcourir la chaîne.",
    "Entrée|Valeur;2|9;9|14;14|5;5|Fin",
    2,
  ],
  [
    "Accéder directement par l’index",
    "Un inode classique contient des pointeurs directs. Ici, son troisième pointeur donne immédiatement le bloc 14. Pour un gros fichier, un pointeur indirect désigne un bloc qui contient lui-même des adresses.",
    "Un bloc de 4 096 octets accueille 1 024 adresses de 4 octets. Ce modèle simplifié varie selon le système de fichiers.",
    "Rang|Adresse;1|2;2|9;3|14;4|5",
    2,
  ],
  [
    "Repérer les blocs libres",
    "Une carte de bits décrit l’occupation du disque. Ici, 1 signifie occupé et 0 signifie libre. La photo utilise quatre blocs, les notes deux et le plan un. Sur 16 blocs, il en reste donc neuf.",
    "Une allocation change un 0 en 1. La libération effectue l’opération inverse.",
    "Usage|Blocs;Occupés|7;Libres|9;Total|16",
    0,
  ],
  [
    "Choisir une stratégie",
    "Pour lire une vidéo en séquence, des blocs voisins facilitent la lecture. Pour consulter directement une page au milieu d’un document qui grandit, un index évite de parcourir toute la chaîne.",
    "La carte de bits répond à une autre question. Elle indique où écrire, sans donner l’ordre des blocs du fichier.",
    "Méthode|À conserver;Contiguë|Début et longueur;Chaînée|Premier et liens;Indexée|Liste des adresses",
    1,
  ],
);
