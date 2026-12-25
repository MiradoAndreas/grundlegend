export const duration = 12;
export const cameras = [
  "-10 0 840 560",
  "95 54 720 480",
  "-10 0 840 560",
  "-45 -160 1140 760",
  "562 -124 560 373.33",
  "239 24 360 240",
  "-45 -160 1140 760",
];
export type Packet = {
  path: string;
  label: string;
  start: number;
  length: number;
  color: string;
};
const dark = "#3d3530",
  teal = "#286d73",
  green = "#3f7755",
  red = "#ad4937";
function send(
  path: string,
  label: string,
  start: number,
  length: number,
  color = dark,
): Packet {
  return { path, label, start, length, color };
}
const cpu = "414 148",
  ram = "569 232";
const toRam = `M${cpu}L345 187L497 272L${ram}`;
const fromRam = `M${ram}L497 272L345 187L${cpu}`;
const read = [
  send(toRam, "adr 24", 0, 2.8),
  send(toRam, "lire", 1.4, 2.8, red),
  send(fromRam, "42", 4.3, 3, teal),
  send(toRam, "adr 28", 7.4, 1.8),
  send(toRam, "lire", 8.2, 1.8, red),
  send(fromRam, "21", 10, 2, teal),
];
const storage = [
  send("M414 148L345 187L298 161L235 196", "bloc 42", 0.1, 2),
  send("M235 196L185 224L75 286", "lire", 2.1, 1.45),
  send("M75 286L185 224L298 161L497 272L569 232", "données", 3.6, 3.9, teal),
  send("M235 196L298 161L345 187L414 148", "IRQ", 7.5, 1.9, red),
  send(
    "M255 389L365 325L415 297L478 261L345 187L414 148",
    "touche",
    5.6,
    3.6,
    red,
  ),
  send("M345 437L455 375L568 312L497 272L569 232", "paquet", 8.7, 3.25, teal),
];
const save = [
  send(
    "M255 389L365 325L415 297L478 261L345 187L414 148",
    "touche",
    0,
    2.8,
    red,
  ),
  send(toRam, "A", 2.9, 2.3, teal),
  send("M414 148L345 187L388 211L325 246L165 336", "pixels", 3.55, 1.85, green),
  send("M414 148L345 187L298 161L235 196", "écrire", 5.7, 1.8),
  send("M569 232L497 272L298 161L185 224L75 286", "fichier", 6.85, 3, teal),
  send("M75 286L185 224L298 161L345 187L414 148", "OK", 9.85, 2.1, green),
];
const cache = [
  send("M785 -28L742 2", "x ?", 0.4, 1.3),
  send("M742 2L711 25", "absent", 1.85, 1.5, red),
  send("M711 25L742 2", "ligne de x", 3.5, 1.6, teal),
  send("M742 2L785 -28", "x", 5.2, 1.4, teal),
  send("M785 -28L742 2", "x ?", 7.1, 1.55),
  send("M742 2L785 -28", "succès", 8.8, 2.4, green),
];
export const routes: Packet[][] = [
  [
    send("M255 389L365 325", "A", 0.1, 1.55, red),
    send("M325 246L165 336", "pixels", 2, 1.6, teal),
    send("M75 286L185 224", "photo", 4.35, 1.9),
    send("M325 246L165 336", "pixels", 6.2, 1.9, teal),
    send("M455 375L345 437", "paquet", 9, 2, green),
  ],
  read,
  storage,
  [
    send(fromRam, "données", 2.9, 2.7, teal),
    ...storage.slice(0, 3).map((p) => ({ ...p, start: p.start + 4.35 })),
  ],
  cache,
  [],
  save,
];
const captions: [number, string][][] = [
  [
    [0, "Le clavier transmet une touche. Le CPU traite l’événement."],
    [2, "L’écran affiche la lettre pendant que le texte reste en RAM."],
    [
      4.3,
      "Le stockage fournit la photo, puis le programme prépare son affichage.",
    ],
    [8.9, "L’interface réseau envoie les données sous forme de paquets."],
  ],
  [
    [0, "Le CPU place l’adresse 24 sur le bus et demande une lecture."],
    [4.3, "La RAM renvoie la valeur 42 au processeur."],
    [7.4, "Le processeur lit ensuite l’adresse 28."],
    [10, "Cette fois, la valeur lue est 21."],
  ],
  [
    [0, "Le pilote commande la lecture du bloc 42."],
    [
      3.6,
      "Les données rejoignent la RAM. Le clavier peut transmettre une touche en parallèle.",
    ],
    [
      7.5,
      "Le contrôleur signale la fin de la lecture par une interruption (IRQ).",
    ],
    [9.45, "La carte réseau transfère un paquet vers la RAM."],
  ],
  [
    [0, "Les registres et les caches se trouvent au plus près des cœurs."],
    [3, "La RAM offre plus d’espace pour les données actives."],
    [
      5.6,
      "Le SSD et le disque dur conservent les fichiers, même sans alimentation.",
    ],
  ],
  [
    [0, "Première lecture de x. Le cache ne contient pas encore sa ligne."],
    [3.5, "La RAM fournit la ligne de x au cache, qui peut répondre au CPU."],
    [7, "Seconde lecture de x. Cette fois, le cache répond directement."],
  ],
  [
    [0, "Le capot se soulève pour révéler les unités du processeur."],
    [2.3, "Chaque cœur dispose de ses propres caches L1 et L2."],
    [5.5, "Les quatre cœurs peuvent consulter le même cache L3."],
    [8.7, "Plusieurs threads peuvent avancer simultanément."],
  ],
  [
    [0, "L’événement remonte du clavier jusqu’au CPU."],
    [2.9, "L’éditeur met le texte en mémoire et actualise l’écran."],
    [5.7, "L’enregistrement transfère le document de la RAM vers le stockage."],
    [9.85, "Le contrôleur confirme la fin de l’écriture durable."],
  ],
];
export function caption(step: number, time: number) {
  return captions[step - 1].findLast(([at]) => time >= at)?.[1];
}
