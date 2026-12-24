export const practice: Record<string, [string, string]> = {
  demarrage: [
    "Le chargeur est introuvable. Le noyau peut-il lancer les services ?",
    "Non. Sans autre voie de démarrage, le noyau ne sera même pas chargé. Vérifie d’abord l’entrée de démarrage et la partition système.",
  ],
  "appels-systeme": [
    "Une lecture de 100 octets en rend 32. Est-ce une erreur ?",
    "Non. Une lecture peut être partielle. Traite les 32 octets reçus et relance la lecture si nécessaire. Sur un fichier ordinaire, un retour nul pour une demande non vide indique la fin.",
  ],
  etats: [
    "Une réponse réseau arrive pendant que le cœur est occupé. Que devient la tâche ?",
    "Elle redevient prête. Le réveil la rend éligible, puis l’ordonnanceur décide du moment où elle reprend.",
  ],
  threads: [
    "Deux threads ont des piles distinctes. Peuvent-ils modifier le même pixel ?",
    "Oui, si le tableau de pixels est partagé. Il faut synchroniser les écritures ou confier des zones distinctes à chaque thread.",
  ],
  bases: [
    "Une tâche arrive à 2 ms, démarre à 5 ms et finit à 9 ms. Quels délais ressent-elle ?",
    "La première réponse prend 5 − 2 = 3 ms. Le séjour dure 9 − 2 = 7 ms, dont 4 ms de calcul continu.",
  ],
  "fcfs-sjf-srtf": [
    "Combien de temps P3 attend-elle avant son premier passage ?",
    "Arrivée à 1 ms, elle démarre à 11 ms en FCFS, à 4 ms en SJF et à 1 ms en SRTF. Elle attend donc 10, 3 ou 0 ms.",
  ],
  tourniquet: [
    "Si le quantum passe à 5 ms, quand B finit-elle ?",
    "A consomme ses 5 ms d’un coup. B termine à 7 ms au lieu de 4 ms, hors coût de commutation.",
  ],
  "files-multiniveaux": [
    "Pourquoi le regain à 12 ms ne termine-t-il pas P1 ?",
    "Il reste 6 ms à P1. Le nouveau tour de 2 ms en Q0 laisse encore 4 ms à exécuter en Q1.",
  ],
  multicoeur: [
    "Quand faut-il renoncer à déplacer la tâche ?",
    "Le gain prévu est de 4 ms. Si le transfert ajoute 4 ms ou plus au cœur destinataire, le temps total ne diminue plus.",
  ],
  mutex: [
    "Un verrou autour de la seule écriture suffit-il ?",
    "Non. Les deux threads peuvent déjà avoir lu 7. Le verrou doit couvrir la lecture, le calcul et l’écriture. Une opération atomique adaptée convient aussi.",
  ],
  interblocage: [
    "Comment empêcher le cycle sans supprimer les deux verrous ?",
    "Impose le même ordre à tous, A avant B. Personne ne peut alors détenir B en attendant A.",
  ],
  pagination: [
    "Quelle adresse physique correspond à 8 192 ?",
    "C’est le premier octet de la page 2. Elle pointe sur le cadre 1, avec un déplacement nul. L’adresse vaut donc 4 096.",
  ],
  "defaut-de-page": [
    "Pourquoi une victime modifiée peut-elle ralentir la reprise ?",
    "Son contenu doit être préservé avant de réutiliser le cadre. Une écriture peut alors s’ajouter à la lecture de la nouvelle page.",
  ],
  interruptions: [
    "La fenêtre est occupée. La touche est-elle perdue ?",
    "Le pilote peut placer l’événement en file. La fenêtre le traitera plus tard, tant que la file ne déborde pas.",
  ],
  dma: [
    "Le processeur peut-il utiliser le tampon dès la commande ?",
    "Il doit attendre la fin du transfert et les vérifications du pilote. Sinon il risque de lire des données incomplètes.",
  ],
  inodes: [
    "Renommer plan.txt dans docs déplace-t-il le bloc 81 ?",
    "Non. Le nom change dans le répertoire. L’inode 42 peut toujours désigner le même bloc.",
  ],
  liens: [
    "Après suppression de plan, que deviennent copie et favori ?",
    "Le lien physique copie garde l’inode accessible. Le lien symbolique favori conserve un chemin devenu introuvable.",
  ],
  allocation: [
    "Si la photo passe à 17 Kio, combien de blocs faut-il ?",
    "Cinq blocs de 4 Kio offrent 20 Kio. Il reste 3 Kio inutilisés. En contigu, le bloc 6 occupé empêche de prolonger directement la zone 2 à 5.",
  ],
  permissions: [
    "Avec 640, un collègue du groupe peut-il corriger le fichier ?",
    "La classe groupe vaut 4, soit lecture seule. Pour autoriser aussi l’écriture, on ajoute 2 au groupe et on obtient 660.",
  ],
  privileges: [
    "Pourquoi autoriser l’ajout au journal sans autoriser sa réécriture ?",
    "Une application compromise pourrait fabriquer de nouvelles entrées, mais elle ne pourrait pas effacer directement les anciennes traces.",
  ],
  "machines-virtuelles": [
    "Peut-on garantir encore 3 Gio à une troisième VM ?",
    "Sans surallocation, 2 + 4 + 3 = 9 Gio dépassent les 8 Gio physiques, avant même les besoins de l’hôte.",
  ],
  conteneurs: [
    "Pourquoi deux processus peuvent-ils porter le PID 1 ?",
    "Chaque espace de noms possède sa numérotation locale. Le noyau de l’hôte distingue les deux processus.",
  ],
  lecture: [
    "Relire immédiatement le même bloc impose-t-il un nouveau DMA ?",
    "Si la page est encore en cache et valide, le noyau peut satisfaire la lecture sans solliciter le périphérique.",
  ],
  diagnostic: [
    "Diviser le temps CPU par deux vaut-il mieux que supprimer la lecture SSD ?",
    "À attentes constantes, le calcul optimisé donne 2,5 + 8 + 4 = 14,5 ms. Une lecture en cache ramène le séjour à 9 ms.",
  ],
};
