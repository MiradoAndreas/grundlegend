// Coordinates are expressed on the board (x, z), then vertically (y).
export type Point = [x: number, z: number, y?: number];
export type Shot = [
  x: number,
  z: number,
  azimuth: number,
  elevation: number,
  zoom: number,
];
type Model =
  | "tile"
  | "chip"
  | "screen"
  | "drive"
  | "folder"
  | "lock"
  | "paper"
  | "stack"
  | "key"
  | "person";
type Frame = { at: number; point: Point; scale: number };
export type Part = {
  label: string;
  model: Model;
  color: string;
  w: number;
  d: number;
  h: number;
  frames: Frame[];
  payload?: boolean;
};

const orange = "#ffad68",
  blue = "#8dc9e8",
  green = "#aed897",
  purple = "#c6afe4",
  ivory = "#f6eadc",
  red = "#f69381",
  metal = "#9cafa9";
const colors = [orange, blue, green, purple];

export function storyboard(slug: string, position: number) {
  // Intervals are half-open. One tick represents one simulated millisecond.
  const trace =
    slug === "files-multiniveaux"
      ? ([
          [2, "P3 · Q0"],
          [6, "P2 · Q1"],
          [9, "P3 · Q1"],
          [10, "P1 · Q2"],
          [11, "P4 · Q0"],
          [12, "P1 · Q2"],
          [14, "P1 · Q0"],
          [18, "P1 · Q1"],
        ] as const)
      : slug === "fcfs-sjf-srtf"
        ? ([
            [
              [7, "P1"],
              [11, "P2"],
              [12, "P3"],
            ],
            [
              [4, "P2"],
              [5, "P3"],
              [12, "P1"],
            ],
            [
              [1, "P2"],
              [2, "P3"],
              [5, "P2"],
              [12, "P1"],
            ],
          ][position - 1] as [number, string][])
        : null;

  const s = position - 1;
  const parts: Part[] = [];
  const tracks: Point[][] = [];
  let shot: Shot = [0, 0, 0, 60, 1.2];
  let caption = "";
  let focus: [number, number] = [0.48, 0.7];
  function direct(shots: Shot[], captions: string[]) {
    shot = shots[s];
    caption = captions[s];
  }
  function put(
    label: string,
    point: Point,
    color = ivory,
    w = 1.65,
    d = 1,
    h = 0.23,
    model: Model = "tile",
  ) {
    const frames: Frame[] = [{ at: 0, point, scale: 1 }];
    parts.push({ label, model, color, w, d, h, frames });
    const motion = {
      to(at: number, p: Point, scale = 1) {
        frames.push({ at, point: p, scale });
        return motion;
      },
      rise(start = 0, finish = 0.5) {
        frames[0] = {
          at: start,
          point: [point[0], point[1], (point[2] ?? 0) + 1.36],
          scale: 0,
        };
        return motion.to(finish, point);
      },
      vanish(at: number) {
        return motion
          .to(at, point)
          .to(at + 0.17, [point[0], point[1], 1.65], 0);
      },
    };
    return motion;
  }
  function device(
    label: string,
    p: Point,
    model: Model,
    color = ivory,
    w = 1.7,
  ) {
    return put(label, p, color, w, 1.22, 0.35, model);
  }
  function send(
    label: string,
    from: Point,
    to: Point,
    color = orange,
    start = 0.08,
    finish = 0.89,
    w = 1.24,
  ) {
    const [x, z, y = 0.55] = from,
      [a, b, c = 0.55] = to;
    const parcel = put(label, [x, z, y], color, w, Math.min(w, 0.67), 0.2);
    parts[parts.length - 1].payload = true;
    return parcel
      .to(0, [x, z, y], 0)
      .to(start, [x, z, y], 0)
      .to(start + (finish - start) * 0.12, [x, z, y])
      .to((start + finish) / 2, [
        (x + a) / 2,
        (z + b) / 2,
        Math.max(y, c) + 0.74,
      ])
      .to(finish, [a, b, c]);
  }
  function wire(...points: Point[]) {
    tracks.push(points);
  }
  switch (slug) {
    case "demarrage": {
      direct(
        [
          [-1.35, -0.55, -19, 52, 1.4],
          [0.65, 1, 12, 73, 1.35],
          [1.4, -0.6, 39, 35, 1.36],
        ],
        [
          "Le micrologiciel choisit le support de démarrage.",
          "Le noyau passe du disque à la mémoire vive.",
          "PID 1 lance les services puis la session.",
        ],
      );
      device("UEFI", [-2.2, -1], "chip", orange);
      device("SSD", [0, -1], "drive");
      device("RAM", [0, 1.38], "stack", blue, 3);
      device(s === 2 ? "Connexion" : "Écran", [2.22, -1], "screen", green);
      wire([-2.2, -1], [0, -1], [0, 1.38], [2.22, 1.38], [2.22, -1]);
      if (!s) send("Amorçage", [-2.2, -1, 0.88], [0, -1, 1]);
      if (s === 1) {
        send("Noyau", [0, -1, 1], [0, 1.38, 0.84]);
        for (let i = 0; i < 5; i++)
          put("", [(i - 2) * 0.5, 1.98, 0.36], green, 0.45, 0.26, 0.12).rise(
            0.09 + i * 0.15,
            0.25 + i * 0.15,
          );
      }
      if (s === 2) {
        send("PID 1", [0, 1.38, 0.8], [1.02, 0.08, 0.1], orange, 0, 0.45);
        send(
          "Services",
          [1.38, 0.35, 0.54],
          [2.55, 0.51, 0.16],
          green,
          0.45,
          1,
        );
      }
      break;
    }
    case "appels-systeme": {
      direct(
        [
          [-1, 0, 21, 63, 1.35],
          [0, -0.8, -22, 49, 1.42],
          [0.5, 0.8, 5, 75, 1.27],
        ],
        [
          "read demande au plus 100 octets.",
          "Le noyau contrôle le descripteur et le tampon.",
          "32 octets restent disponibles avant la fin.",
        ],
      );
      put("Utilisateur", [-2, 1.86], blue, 2.2, 0.68);
      put("Mode noyau", [1.5, 1.86], green, 3.1, 0.68);
      put("", [-0.65, 0], metal, 0.11, 5, 0.34);
      device("Éditeur", [-2.1, -0.65], "screen", blue);
      device("Accès", [0.45, -0.8], "lock", orange);
      device("Fichier", [2.37, -0.8], "paper");
      if (!s) send("read", [-2.1, 0.5], [0.45, 0.45]);
      if (s === 1)
        ["fd", "Tampon"].forEach((v, i) =>
          send(
            v,
            [-2, 0.55],
            [0.15 + i * 1.7, 0.6],
            green,
            i * 0.38,
            0.5 + i * 0.38,
          ),
        );
      if (s === 2) {
        send("100 ?", [-2.1, 0.5], [2.37, 0.4], orange, 0, 0.38);
        send("32 octets", [2.37, 0.4], [-2.1, 0.5], green, 0.4, 0.97);
      }
      break;
    }
    case "etats": {
      direct(
        [
          [-1.6, 0.68, 14, 69, 1.42],
          [0, -0.9, -31, 44, 1.36],
          [0.2, 0.98, 7, 72, 1.3],
        ],
        [
          "0–2 ms · attente dans la file des prêts",
          "2–5 ms · le cœur exécute la tâche",
          "À 13 ms, le réseau réveille la tâche.",
        ],
      );
      const stations: Point[] = [
        [-2, 1],
        [0, -1.45],
        [2, 1],
      ];
      wire(...stations, stations[0]);
      device("CPU", stations[1], "chip");
      put("Prêt", stations[0], green, 2, 1.5);
      put("Bloqué", stations[2], purple, 2, 1.5);
      const path: Point[] = [
        [-2, -1, 0.45],
        [-2, 1.99, 0.25],
        [0, -0.29, 0.31],
        [2, 1.99, 0.25],
      ];
      if (s === 2) {
        send("Paquet", [2, -1.5], [2, 0, 0.23], blue, 0, 0.4);
        send("Tâche", path[3], path[1], orange, 0.4, 1);
      } else {
        const task = send(
          "Tâche",
          path[s],
          path[s + 1],
          orange,
          0,
          s ? 0.53 : 0.86,
        );
        if (s) task.to(0.73, [1, 0, 1.5]).to(1, path[3]);
      }
      break;
    }
    case "threads": {
      direct(
        [
          [-1.65, -0.55, -24, 55, 1.4],
          [1.55, -0.5, 27, 66, 1.4],
          [0, 1.24, 0, 76, 1.36],
        ],
        [
          "Le clic est enregistré sur la pile privée de A.",
          "B décode les lignes pendant que A traite les clics.",
          "Le tampon partagé devient lisible par A.",
        ],
      );
      for (const i of [-1, 1]) {
        device(
          i < 0 ? "Pile A" : "Pile B",
          [i * 1.85, -1.25],
          "stack",
          i < 0 ? blue : purple,
          2.3,
        );
        wire([i * 1.85, -1.25], [i * 1.85, 1.28]);
      }
      put("", [0, 1.28], ivory, 5.6, 1.56);
      put("Tas partagé", [-1.37, 1.28, 0.24], ivory, 2.5, 0.9, 0.04);
      if (!s) send("x, y", [0, 1.28], [-1.85, -0.23, 0.28]);
      else {
        for (let i = 0; i < 8; i++)
          send(
            String(i + 1),
            [1.85, -1.25, 0.87],
            [0.4 + (i % 4) * 0.5, 1 + Math.floor(i / 4) * 0.56, 0.26],
            colors[i % 3],
            i * 0.055,
            0.42 + i * 0.055,
            0.44,
          );
        if (s === 2)
          send("Prêt", [1.2, 1.28, 0.54], [-1.85, -0.23, 0.28], green, 0.67, 1);
        else send("Clic", [-1.8, 1.25], [-1.85, -0.23, 0.28], blue);
      }
      break;
    }
    case "bases": {
      direct(
        [
          [-1.6, 0, 32, 55, 1.52],
          [-0.7, 0.5, -12, 77, 1.43],
          [0.44, 0, 0, 65, 1.2],
        ],
        ["Arrivée à 2 ms", "Réponse · 5 − 2 = 3 ms", "Séjour · 9 − 2 = 7 ms"],
      );
      const x = (i: number) => i * 0.64 - 2.88;
      for (let i = 0; i < 10; i++)
        put(String(i), [x(i), 1.18], ivory, 0.63, 0.68);
      [2, 5, 9].forEach((v, i) => {
        if (i <= s)
          put(
            ["Arrivée", "Début", "Fin"][i],
            [x(v), -1.17],
            colors[i],
            1.32,
            0.7,
          ).rise(i * 0.22, i * 0.22 + 0.36);
      });
      const limit = [2, 5, 9][s];
      for (let i = 2; i < limit; i++)
        put("", [x(i + 0.5), 0], i < 5 ? blue : green, 0.64, 0.95).rise(
          i * 0.07,
          i * 0.07 + 0.3,
        );
      put("t", [x(0), 0, 0.31], orange, 0.58, 0.55).to(0.9, [
        x(limit),
        0,
        0.31,
      ]);
      break;
    }
    case "fcfs-sjf-srtf": {
      direct(
        [
          [-0.84, 1, 16, 73, 1.26],
          [0.55, -0.6, -24, 51, 1.34],
          [0, 0.1, 2, 78, 1.32],
        ],
        [
          "FCFS · ordre d’arrivée",
          "SJF · la tâche prête la plus courte",
          "SRTF · P3 interrompt P2 à 1 ms",
        ],
      );
      device("CPU", [0, -1.26], "chip", ivory, 2.2);
      put("Entrée", [-2.43, -1.26], metal);
      put(["FCFS", "SJF", "SRTF"][s], [2.44, -1.26], green);
      let previous = 0;
      for (const [until, id] of trace ?? []) {
        const a = previous / 12,
          b = Number(until) / 12;
        const color = colors[Number(String(id)[1]) - 1];
        const x = (a + b - 1) * 3;
        const origin: Point = [-2.44, -1.26, 0.35];
        put(String(id), origin, color, 1.2, 0.78)
          .to(0, origin, 0)
          .to(a, origin, 0)
          .to(a + (b - a) * 0.27, [0, -0.21, 0.46])
          .to(a + (b - a) * 0.7, [0, -0.21, 0.46])
          .to(b, [x, 1.1, 0.1], 0);
        put(
          String(id),
          [x, 1.1, 0.1],
          color,
          Math.max(0.48, 6 * (b - a) - 0.05),
          1,
        ).rise(a + (b - a) * 0.7, b);
        previous = Number(until);
      }
      wire([-3, 1.1], [3, 1.1]);
      break;
    }
    case "tourniquet": {
      direct(
        [
          [0, -1.1, -14, 54, 1.46],
          [0, 0.6, 27, 69, 1.28],
          [-1, 0, -34, 48, 1.36],
        ],
        [
          "2 ms consommées, il reste 3 ms à A.",
          "B termine, puis A reprend le cœur.",
          "Une arrivée prioritaire passe devant A et B.",
        ],
      );
      device("CPU", [0, -1.24], "chip");
      put("File circulaire", [0, 1.9], metal, 3, 0.66);
      wire([-2, 0.8], [0, -1.24], [2, 0.8], [-2, 0.8]);
      const a = put("A", [-2, 0.8], orange);
      const b = put("B", [0, 0.8], blue);
      if (!s)
        a.to(0.35, [0, -0.32, 0.31]).to(0.65, [0, -0.32, 0.31]).to(1, [2, 0.8]);
      if (s === 1) {
        b.to(0.32, [0, -0.32, 0.31]).to(0.49, [2, -1.24], 0);
        a.to(0.4, [-2, 0.8]).to(0.8, [0, -0.32, 0.31]);
      }
      if (s === 2) send("Urgent", [2, 0.8], [0, -0.32, 0.31], red);
      break;
    }
    case "files-multiniveaux": {
      direct(
        [
          [-0.8, -1.4, 25, 55, 1.38],
          [-0.45, -0.5, -20, 67, 1.33],
          [-1, 0.12, 0, 80, 1.22],
          [0.64, 0, 17, 49, 1.36],
          [1.2, -0.6, -28, 52, 1.43],
          [0, 0.2, 5, 74, 1.32],
          [0, 0, 34, 45, 1.08],
        ],
        [
          "Q0 passe avant Q1 et Q2.",
          "P3 redescend derrière P2.",
          "La remontée évite une attente indéfinie.",
          "P2 puis P3 libèrent Q1.",
          "P4 interrompt P1 de 10 à 11 ms.",
          "P1 retrouve Q0 à 12 ms.",
          "18 ms de calcul, sans temps mort.",
        ],
      );
      for (let i = 0; i < 3; i++) {
        const z = (i - 1) * 1.58;
        put("Q" + i, [-2.78, z], colors[i], 1, 0.96);
        put("", [-0.53, z], ivory, 3.38, 1.17, 0.1);
        wire([1.16, z], [2.26, z], [2.26, 0]);
      }
      device("CPU", [2.26, 0], "chip", orange);
      // The same scheduler run is replayed with a different observation window.
      const windows: [number, number][] = [
        [1, 2],
        [2, 3],
        [11, 13],
        [4, 8],
        [10, 11],
        [12, 14],
        [15, 17],
      ];
      const [begin, finish] = windows[s];
      focus = [begin / 18, finish / 18];
      const jobs = ["P1", "P2", "P3", "P4"];
      jobs.forEach((name, j) => {
        const entry: Point = [0.4, 1.58 * (1 - j), 0.14];
        const initial: Point = j === 3 ? [-1.42, -1.58, 0.15] : entry;
        let waiting = initial;
        const job = put(name, initial, colors[j], 1.14, 0.77);
        if (j === 3)
          job
            .to(0, [-1.42, -1.58, 0.15], 0)
            .to(9.8 / 18, [-1.42, -1.58, 0.15], 0);
        let start = 0;
        for (const [until, title] of trace ?? []) {
          const a = start / 18,
            b = Number(until) / 18;
          if (String(title).startsWith(name)) {
            const next: Point =
              Number(until) === 2
                ? [-1.14, 0, 0.2]
                : Number(until) === 10
                  ? [0, 1.58, 0.2]
                  : Number(until) === 12
                    ? [0, -1.58, 0.2]
                    : Number(until) === 14
                      ? [0, 0, 0.2]
                      : [2.36, -1.8, 1];
            job
              .to(a, waiting)
              .to(a + 0.014, [2.26, 0.9, 0.51])
              .to(b - 0.015, [2.26, 0.9, 0.51])
              .to(b, next, next[2] === 1 ? 0 : 1);
            waiting = next;
          }
          start = Number(until);
        }
      });
      break;
    }
    case "multicoeur": {
      direct(
        [
          [-1.25, 0.2, 23, 59, 1.39],
          [0, 0.4, -8, 77, 1.28],
          [1.44, -0.4, -30, 50, 1.36],
        ],
        [
          "12 ms contre 4 ms · le second cœur attend.",
          "Une tâche migre et les deux cœurs finissent à 8 ms.",
          "Le rechargement du cache ajoute 1 ms.",
        ],
      );
      for (const i of [-1, 1])
        device(
          "Cœur " + (i < 0 ? 1 : 2),
          [i * 1.76, -1.45],
          "chip",
          i < 0 ? blue : green,
          2.1,
        );
      for (let i = 0; i < 4; i++) {
        const p: Point = [
          i === 3 ? 1.76 : -1.76,
          i === 3 ? 0.24 : i * 0.91 + 0.24,
        ];
        const task = put("4 ms", p, i === 2 ? orange : ivory, 2, 0.8);
        if (i === 2 && s) task.to(0.4, [0, 1, 1.55]).to(0.78, [1.76, 1.15]);
        else task.rise(0.08 * i, 0.08 * i + 0.33);
      }
      if (s === 2) put("Cache +1", [1.76, 2.06], red, 2, 0.78).rise(0.6, 1);
      break;
    }
    case "mutex": {
      direct(
        [
          [0, -0.6, -17, 63, 1.39],
          [0.5, 0.75, 17, 71, 1.34],
          [0, 0, 38, 45, 1.22],
        ],
        [
          "Deux lectures de la même valeur.",
          "Les deux écritures valent 8. Un incrément est perdu.",
          "A libère le verrou avant que B lise 8.",
        ],
      );
      device("A", [-2.13, -1.22], "chip", blue);
      device("B", [2.84, -0.38], "chip", purple);
      put("Compteur", [0, 1.96], metal, 2.4, 0.63);
      put("7", [0, 1], ivory, 1.36, 0.67);
      if (s === 2)
        device("Mutex", [0, -2.65], "lock", orange, 1.36)
          .to(0.28, [-0.78, -2.08, 0.18])
          .to(0.54, [-0.78, -2.08, 0.18])
          .to(0.85, [1.05, -1.64, 0.18]);
      for (let i = 0; i < 2; i++) {
        const p: Point = i ? [2.84, 0.35, 0.38] : [-2.13, -0.1, 0.38];
        const q: Point = [0, 1, 0.25 + i * 0.23];
        if (!s) send("7", q, p, i ? purple : blue, i * 0.23, 0.65 + i * 0.23);
        else
          send(
            i && s === 2 ? "9" : "8",
            p,
            q,
            i ? purple : blue,
            i * 0.45,
            0.46 + i * 0.45,
          );
      }
      break;
    }
    case "interblocage": {
      direct(
        [
          [0, -1.2, 11, 60, 1.36],
          [0, 0, -14, 79, 1.23],
          [-1, 0.32, 34, 48, 1.38],
        ],
        [
          "Chaque thread détient une ressource.",
          "Alice attend B et Bob attend A.",
          "Ordre A puis B · Bob attend sans retenir B.",
        ],
      );
      for (let i = 0; i < 2; i++) {
        const x = i ? 1.93 : -1.93;
        device(i ? "Bob" : "Alice", [x, 1.36], "person", colors[i]);
        const lock = device(i ? "B" : "A", [x, -1.38], "lock", colors[i]);
        if (!s) lock.to(i * 0.34, [x, -1.38]).to(0.33 + i * 0.35, [x, -0.49]);
        if (s === 1) {
          wire([x, 1.36], [-x, -1.38]);
          const z = i ? 0.46 : -0.43;
          const start = i * 0.45;
          const origin: Point = [x * 0.49, z, 0.13];
          put(i ? "Attend A" : "Attend B", origin, red, 1.53, 0.62)
            .to(0, origin, 0)
            .to(start, origin, 0)
            .to(start + 0.11, origin)
            .to(start + 0.46, [-x * 0.55, z, 0.13]);
        }
        if (s === 2)
          lock
            .to(i * 0.42, [x, -1.38])
            .to(0.47 + i * 0.42, [-2.46 + i * 1.85, -0.49]);
      }
      break;
    }
    case "pagination": {
      direct(
        [
          [-1.45, 0.25, 16, 63, 1.42],
          [0, 0, -9, 77, 1.39],
          [1.3, 0.47, 26, 56, 1.4],
        ],
        [
          "5 000 = 1 × 4 096 + 904",
          "Page 1 → cadre 6",
          "6 × 4 096 + 904 = 25 480",
        ],
      );
      if (!s) {
        put("Adresse virtuelle · 5 000", [0, -1.65], ivory, 4.7, 1.16);
        put("4 096 octets", [-1.6, 1.61], blue, 2.76, 0.82);
        put("904 octets", [1.6, 1.61], orange, 2.76, 0.82);
        wire([0, -1.65], [-1.6, 0], [-1.6, 1.61]);
        wire([0, -1.65], [1.6, 0], [1.6, 1.61]);
        send(
          "Page 1",
          [-1, -0.62, 0.16],
          [-1.6, 0.22, 0.18],
          blue,
          0,
          0.53,
          1.86,
        );
        send(
          "Décalage",
          [1, -0.62, 0.16],
          [1.6, 0.22, 0.18],
          orange,
          0.45,
          0.97,
          1.86,
        );
        break;
      }
      [3, 6, 1].forEach((frame, i) => {
        put("Page " + i, [-2.39, (i - 1) * 1.4], colors[i]);
        put(i + " → " + frame, [0, (i - 1) * 1.4], colors[i], 1.36);
        wire(
          [-2.39, (i - 1) * 1.4],
          [0, (i - 1) * 1.4],
          [2.32, (frame - 3.5) * 0.62],
        );
      });
      for (let i = 0; i < 8; i++)
        put(
          "Cadre " + i,
          [2.32, (i - 3.5) * 0.62],
          i === 6 ? blue : ivory,
          1.73,
          0.56,
        );
      if (s === 1)
        send("MMU", [-2.39, 0], [0, 0, 0.65], orange, 0, 0.48)
          .to(0.65, [0, 0, 0.65])
          .to(1, [2.32, 1.55, 0.22]);
      if (s === 2) send("+904", [0, 0], [2.32, 1.55, 0.22]);
      break;
    }
    case "defaut-de-page": {
      direct(
        [
          [-1.4, -0.38, -12, 64, 1.42],
          [0.66, 0, 29, 43, 1.4],
          [0, 0.12, 3, 73, 1.26],
        ],
        [
          "Page 2 absente · le processeur suspend la lecture.",
          "Le cadre 4 doit être libéré avant le chargement.",
          "Page 2 présente · la même instruction reprend.",
        ],
      );
      device("CPU", [-2.32, -0.45], "chip");
      device("Disque", [2.29, -0.45], "drive");
      for (let i = 0; i < 5; i++)
        put(
          i === 2 ? "Cadre 4" : String(i + 2),
          [0, (i - 2) * 1],
          i === 2 ? green : metal,
          1.78,
          0.91,
        );
      if (!s) send("Absente", [-2.32, -0.45, 0.9], [-1.42, 1.62], red);
      if (s < 2) {
        const old = put("Page 7", [0, 0, 0.28], orange, 1.36, 0.72);
        if (s) old.to(0.45, [1.33, 0, 1.5]).to(0.95, [2.29, 0.95, 0.19]);
      }
      if (s === 2) {
        send("Page 2", [2.29, -0.45, 0.95], [0, 0, 0.3], blue, 0, 0.57);
        put("Page 2", [0, 0, 0.29], blue, 1.36, 0.72).rise(0.55, 0.65);
        send("Lire", [0, 0, 0.6], [-2.32, 0.88, 0.16], green, 0.57, 1);
      }
      break;
    }
    case "interruptions": {
      direct(
        [
          [-1.25, 1, 19, 65, 1.41],
          [0.4, -0.73, -28, 48, 1.38],
          [1.38, 0.26, 9, 50, 1.37],
        ],
        [
          "La touche déclenche une interruption.",
          "Le pilote met le code en attente.",
          "La fenêtre active reçoit la lettre.",
        ],
      );
      device("CPU", [-1.75, -1.34], "chip");
      device("Éditeur", [1.9, -1.25], "screen", blue, 2.35);
      put("File", [1.99, 1.28], green, 2.1, 1.15);
      for (let i = 0; i < 12; i++) {
        const p: Point = [
          -2.75 + (i % 4) * 0.74,
          0.67 + Math.floor(i / 4) * 0.69,
          0.12,
        ];
        const key = put("AZERQSDFWXCV"[i], p, i ? ivory : orange, 0.66, 0.61);
        if (!i && !s) key.to(0.18, [-2.75, 0.67, -0.1]).to(0.4, p);
      }
      if (!s) send("IRQ", [-2.75, 0.67], [-1.75, -0.18, 0.19], orange, 0.2);
      if (s === 1) send("Code", [-1.75, -0.18, 0.19], [1.99, 2.22, 0.26], blue);
      if (s === 2) {
        send("A", [1.99, 2.22, 0.26], [1.9, -0.1, 0.31], orange);
        put("A", [1.91, -1.21, 1.03], green, 0.68, 0.56).rise(0.87, 0.98);
      }
      break;
    }
    case "dma": {
      direct(
        [
          [0.15, -1, 33, 57, 1.4],
          [0, 1, 0, 75, 1.28],
          [0.54, -0.34, -27, 46, 1.38],
        ],
        [
          "Le CPU indique la destination du transfert.",
          "4 096 octets passent du SSD au tampon.",
          "L’interruption de fin réveille le lecteur.",
        ],
      );
      device("CPU", [0, -1.56], "chip");
      device("SSD", [-2.28, 0.93], "drive");
      device("RAM", [2.28, 0.93], "stack", blue);
      wire(
        [-2.28, 0.93],
        [2.28, 0.93],
        [2.28, -1.56],
        [0, -1.56],
        [-2.28, -1.56],
        [-2.28, 0.93],
      );
      if (!s) send("Adresse", [0, -1.56, 0.86], [-2.28, -0.31, 0.15]);
      if (s === 1)
        for (let i = 0; i < 8; i++)
          send(
            String(i + 1),
            [-2.28, 0.93, 1],
            [1.75 + (i % 4) * 0.36, 1.88 + Math.floor(i / 4) * 0.45, 0.12],
            colors[i % 4],
            i * 0.067,
            0.51 + i * 0.067,
            0.32,
          );
      if (s === 2) {
        send("IRQ", [-2.28, 0.93, 1], [0, -0.41, 0.16], orange, 0, 0.52);
        send("Prêt", [0, -0.41, 0.16], [0, 1.88], green, 0.52, 1);
      }
      break;
    }
    case "inodes": {
      direct(
        [
          [-1.44, -1, 25, 50, 1.41],
          [0.7, 0, -18, 59, 1.42],
          [1, 1.22, 3, 74, 1.35],
        ],
        ["/ → docs", "docs → plan.txt", "Inode 42 → bloc 81"],
      );
      const path: Point[] = [
        [-2.38, -1.5],
        [-0.41, -0.52],
        [1.68, 0.4],
        [2.12, 1.98],
      ];
      device("/", path[0], "folder", orange);
      device("docs", path[1], "folder", blue);
      device("plan.txt", path[2], "paper");
      put("Bloc 81", path[3], green, 2, 0.8);
      wire(...path);
      send(
        ["12", "42", "81"][s],
        [path[s][0], path[s][1], 1],
        [path[s + 1][0], path[s + 1][1], 0.87],
        orange,
        0,
        0.96,
        0.88,
      );
      break;
    }
    case "liens": {
      direct(
        [
          [-0.4, -0.5, -25, 54, 1.31],
          [-1.65, 0.48, 16, 70, 1.39],
          [1.06, 0.6, 31, 51, 1.32],
        ],
        [
          "Deux noms, un seul inode.",
          "Le chemin de favori devient introuvable.",
          "Le descripteur ouvert maintient le fichier en vie.",
        ],
      );
      const inode = device("Inode 42", [0.48, 0], "chip", green);
      const data = device("Données", [2.54, 0], "drive");
      const plan = device("plan", [-2.21, -1.58], "paper", blue);
      const copy = device("copie", [-2.21, 0], "paper", orange);
      wire([-2.21, 0], [0.48, 0], [2.54, 0]);
      if (!s) {
        wire([-2.21, -1.58], [0.48, 0]);
        copy.rise();
        send("42", [-2.21, 0, 0.69], [0.48, 1.28, 0.3], orange, 0.47, 1);
      }
      if (s) plan.vanish(0.18);
      if (s === 1) {
        device("favori", [-2.21, 1.62], "paper", purple);
        send("Erreur", [-2.21, 1.62, 0.67], [-2.21, -1.58, 0.27], red, 0.39);
      }
      if (s === 2) {
        copy.vanish(0.51);
        send("Ouvert", [2, 1.89], [0.48, 1.28, 0.3], green, 0, 0.68);
        send("Fermer", [0.48, 1.28, 0.3], [0.48, 0, 1.2], orange, 0.69, 0.87);
        inode.vanish(0.83);
        data.vanish(0.83);
      }
      break;
    }
    case "permissions": {
      direct(
        [
          [-1.75, -0.3, 18, 64, 1.42],
          [0, 0.45, 0, 78, 1.36],
          [1.7, 0, -22, 49, 1.4],
        ],
        [
          "Propriétaire · 4 + 2 = 6",
          "Groupe · lecture seule",
          "Autres · aucun droit",
        ],
      );
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 2.15;
        put(
          ["Propriétaire", "Groupe", "Autres"][i],
          [x, -1.93],
          colors[i],
          2,
          0.79,
        );
        ["r · 4", "w · 2", "x · 1"].forEach((v, j) => {
          const enabled = i + j < 2;
          const key = put(
            enabled ? v : v[0] + " · 0",
            [x, j * 0.86 - 1],
            enabled ? green : metal,
            1.92,
            0.77,
          );
          if (s === i) {
            const z = j * 0.86 - 1;
            key
              .to(j * 0.22, [x, z])
              .to(j * 0.22 + 0.16, [x, z, 0.42])
              .to(j * 0.22 + 0.36, [x, z]);
          }
        });
        device(
          "640"[i],
          [x, 1.91],
          i === 2 ? "lock" : "key",
          i === 2 ? red : green,
          1.47,
        );
      }
      break;
    }
    case "privileges": {
      direct(
        [
          [-1.61, -0.35, -29, 49, 1.41],
          [0.25, -0.8, 13, 69, 1.43],
          [1.62, 0, 33, 48, 1.4],
        ],
        [
          "Le serveur lit les pages.",
          "Le collecteur ajoute une ligne au journal.",
          "La demande est bloquée avant le dossier privé.",
        ],
      );
      device("Serveur", [0, 1.62], "chip", blue);
      device("Pages", [-2.21, -1.25], "folder", green);
      device("Journal", [0, -1.25], "stack");
      device("Secrets", [2.21, -1.25], "lock", red);
      for (let i = -1; i <= 1; i++) wire([0, 1.62], [i * 2.21, -1.25]);
      if (!s) send("HTML", [-2.21, -1.25, 0.75], [0, 0.28, 0.2], green);
      if (s === 1) {
        send("+ ligne", [0, 1.62, 0.91], [0, -0.22, 0.28]);
        put("+1", [0, -1.25, 0.95], green, 1.28, 0.8, 0.16).rise(0.84, 0.99);
      }
      if (s === 2)
        send("Refus", [0, 1.62, 0.91], [1.76, 0.02], red, 0, 0.55).to(
          1,
          [0, 0.28, 0.2],
        );
      break;
    }
    case "machines-virtuelles": {
      direct(
        [
          [-1.48, -0.51, -28, 47, 1.32],
          [1.47, -0.52, 32, 42, 1.35],
          [0, 1.37, 4, 74, 1.23],
        ],
        [
          "VM A · matériel virtuel et noyau Linux",
          "VM B · autre noyau, tables indépendantes",
          "6 Gio attribués sur 8 Gio physiques",
        ],
      );
      put("Hyperviseur", [0, 0.78], metal, 6.3, 0.85, 0.36);
      for (let i = 0; i < 2; i++) {
        const x = i ? 1.66 : -1.66;
        put("", [x, -0.9], colors[i], 3, 2.15, 0.31);
        put(i ? "VM B" : "VM A", [x, -0.11, 0.32], colors[i], 2.74, 0.51, 0.05);
        const os = device(
          i ? "FreeBSD" : "Linux",
          [x, -1.31, 0.36],
          "chip",
          ivory,
          2.16,
        );
        if (i === s) {
          os.rise(0.04, 0.35);
          send(
            "Adresse " + (i ? "B" : "A"),
            [x, -1.31, 1.2],
            [x, 0.78, 0.6],
            colors[i],
            0.34,
            0.67,
          );
          send(
            i ? "RAM B" : "RAM A",
            [x, 0.78, 0.6],
            [i ? 0 : -2.28, 1.97, 0.5],
            colors[i],
            0.68,
            0.97,
          );
        }
        wire([x, 0], [x, 0.78]);
      }
      for (let i = 0; i < 8; i++) {
        const block = put(
          i < 6 ? (i < 2 ? "A" : "B") : "",
          [(i - 3.5) * 0.76, 1.97],
          i < 6 ? colors[i < 2 ? 0 : 1] : ivory,
          0.69,
          0.69,
        );
        if (s === 2 && i < 6) block.rise(i * 0.1, 0.4 + i * 0.1);
      }
      break;
    }
    case "conteneurs": {
      direct(
        [
          [-1.26, -0.45, 23, 63, 1.36],
          [1.23, -0.44, -14, 74, 1.34],
          [0, 1.1, 8, 45, 1.39],
        ],
        [
          "Chaque espace de noms possède son PID 1.",
          "Deux budgets mémoire distincts.",
          "Les appels convergent vers le même noyau.",
        ],
      );
      device("Linux partagé", [0, 1.56], "chip", green, 4.78);
      for (let i = 0; i < 2; i++) {
        const x = i ? 1.68 : -1.68;
        put(i ? "API" : "Web", [x, -1.91], colors[i], 2.94, 0.73);
        for (const side of [-1, 1])
          put("", [x + side * 1.4, -0.5], colors[i], 0.12, 1.98, 0.67);
        const name = s === 1 ? (i ? "1 Gio" : "512 Mio") : "PID 1";
        if (s === 2)
          send(
            "Appel",
            [x, -0.68],
            [x * 0.76, 0.23, 0.29],
            colors[i],
            i * 0.26,
            0.71 + i * 0.26,
          );
        else
          put(
            name,
            [x, -0.28],
            colors[i],
            2,
            1,
            s === 1 ? 0.4 + i * 0.66 : 0.38,
          ).rise(i * 0.26, 0.62 + i * 0.26);
      }
      break;
    }
    case "lecture": {
      direct(
        [
          [-1.56, 0, -16, 44, 1.39],
          [0.24, -0.94, 22, 70, 1.37],
          [0.34, 0.62, -30, 51, 1.29],
        ],
        [
          "read franchit la frontière du noyau.",
          "Cache vide · le lecteur se bloque.",
          "Le disque remplit le cache, puis le lecteur reprend.",
        ],
      );
      device("Lecteur", [-2.34, 1.24], "screen", blue);
      device("Noyau", [-2.34, -1.16], "chip");
      device("Cache", [0, -1.16], "stack", green);
      device("Pilote", [2.34, -1.16], "chip", purple);
      device("Disque", [2.34, 1.24], "drive");
      wire(
        [-2.34, 1.24],
        [-2.34, -1.16],
        [2.34, -1.16],
        [2.34, 1.24],
        [0, -1.16],
        [-2.34, 1.24],
      );
      if (!s) send("read", [-1.17, 1.95], [-2.34, -0.02, 0.32]);
      if (s === 1)
        send("Absent", [0, -1.16, 0.85], [2.34, -0.1, 0.3], red, 0, 0.51).to(
          0.96,
          [1.04, 0.89, 0.18],
        );
      if (s === 2) {
        send("DMA", [2.34, 1.24, 1], [0, 0.04, 0.18], orange, 0, 0.49);
        send("Octets", [0, 0.04, 0.48], [-1.12, 2.25], green, 0.49, 1);
      }
      break;
    }
    case "diagnostic": {
      direct(
        [
          [-1.42, -0.7, 16, 56, 1.35],
          [0, -0.76, -5, 76, 1.36],
          [-0.4, 0.5, -23, 55, 1.24],
        ],
        [
          "CPU · 2 + 3 = 5 ms",
          "Attentes · 8 + 4 = 12 ms",
          "Avec le cache · 17 − 8 = 9 ms",
        ],
      );
      for (let lane = 0; lane <= (s === 2 ? 1 : 0); lane++) {
        const z = lane ? 1.65 : -0.64;
        let x = -3.15;
        [2, 8, 4, 3].forEach((n, i) => {
          if (lane && i === 1) return;
          const w = n * 0.37;
          const bar = put(
            i === 1 ? "SSD · 8" : i === 2 ? "File · 4" : String(n),
            [x + w / 2, z],
            i === 1 ? orange : i === 2 ? purple : blue,
            w - 0.04,
            1.08,
            0.42,
          );
          if (
            lane ||
            (s === 0 && (i === 0 || i === 3)) ||
            (s === 1 && (i === 1 || i === 2))
          )
            bar.rise(i * 0.16, 0.47 + i * 0.16);
          x += w;
        });
        put(
          lane ? "Cache · 9 ms" : "Initial · 17 ms",
          [-1.7, z - 1.03],
          ivory,
          2.9,
          0.64,
        );
      }
      break;
    }
    case "allocation": {
      direct(
        [
          [0, 0, 28, 47, 1.1],
          [0.42, -1.16, -11, 71, 1.39],
          [0, 0.3, 4, 77, 1.23],
          [0, -1, 18, 50, 1.36],
          [0.7, -0.22, -26, 43, 1.32],
          [0, 0, 0, 84, 1.23],
          [0, 0.12, 39, 42, 1.05],
        ],
        [
          "14 Kio occupent quatre blocs.",
          "Blocs voisins · 2 à 5",
          "Chaîne · 2 → 9 → 14 → 5",
          "La FAT rassemble les liens.",
          "Troisième adresse · bloc 14",
          "7 occupés, 9 libres",
          "Adresses du fichier et espace libre",
        ],
      );
      const chain = position <= 2 ? [2, 3, 4, 5] : [2, 9, 14, 5];
      const cell = (n: number): Point => [
        ((n % 4) - 1.5) * 1.6,
        (Math.floor(n / 4) - 1.5) * 1.2,
      ];
      for (let n = 0; n < 16; n++) {
        const rank = chain.indexOf(n);
        const color =
          rank >= 0
            ? orange
            : position === 1
              ? ivory
              : [6, 12].includes(n)
                ? blue
                : n === 7
                  ? green
                  : ivory;
        const value =
          position === 6
            ? String(Number(color !== ivory))
            : rank < 0
              ? String(n)
              : position === 1
                ? rank === 3
                  ? "2 Kio"
                  : "4 Kio"
                : position === 4
                  ? n + " → " + (chain[rank + 1] ?? "fin")
                  : String(n);
        const p = cell(n);
        const block = put(value, p, color, 1.48, 1.06);
        const time =
          position === 6
            ? n * 0.049
            : position === 5
              ? 0.51
              : rank * 0.19 + 0.06;
        if (position === 6 || (position === 5 ? n === 14 : rank >= 0)) {
          block
            .to(time, p)
            .to(time + 0.1, [p[0], p[1], 0.56])
            .to(time + 0.19, [p[0], p[1], 0.16]);
        }
      }
      if (position === 7) {
        send("Index 3", [-2.2, -2.4, 1], [0.8, 1.8, 1], purple, 0.72, 0.98);
      }
      if (position === 5)
        send("Index 3", [-2.2, -2.4, 1], [0.8, 1.8, 1], purple, 0.08, 0.55);
      if ([2, 3, 4, 7].includes(position))
        for (let j = 0; j < 3; j++) {
          const [x, z] = cell(chain[j]),
            [a, b] = cell(chain[j + 1]);
          send(
            (position === 4 ? "FAT " : "Bloc ") + chain[j + 1],
            [x, z, 0.8],
            [a, b, 0.8],
            green,
            0.13 + j * 0.19,
            0.32 + j * 0.19,
          );
        }
      break;
    }
  }
  return { parts, tracks, shot, caption, trace, focus };
}
