// Each cue starts at a fraction of the lesson clock. Only the named actors
// stay in the foreground. A blank cue restores the complete diagram.
type Cue = [at: number, ...actors: string[]];
export function attention(slug: string, p: number): Cue[] {
  const i = p - 1;
  switch (slug) {
    case "demarrage":
      return [
        [
          [0, "UEFI"],
          [0.58, "UEFI", "SSD"],
          [0.89, "SSD"],
        ],
        [
          [0, "SSD"],
          [0.43, "SSD", "RAM"],
          [0.89, "RAM"],
        ],
        [
          [0, "RAM"],
          [0.45, "RAM", "Connexion"],
          [0.86, "Connexion"],
        ],
      ][i] as Cue[];
    case "appels-systeme":
      return p === 3
        ? [
            [0, "Éditeur"],
            [0.32, "Fichier"],
            [0.75, "Fichier", "Éditeur"],
          ]
        : [
            [0, "Utilisateur", "Éditeur"],
            [0.35, "Accès", "Mode noyau"],
            [0.76, "Accès", "Fichier", "Mode noyau"],
          ];
    case "etats":
      return p === 1
        ? [[0, "Prêt"]]
        : p === 2
          ? [
              [0, "Prêt", "CPU"],
              [0.35, "CPU"],
              [0.78, "Bloqué"],
            ]
          : [
              [0, "Bloqué"],
              [0.4, "Bloqué", "Prêt"],
              [0.84, "Prêt"],
            ];
    case "threads":
      return p === 1
        ? [[0, "Pile A"]]
        : p === 2
          ? [[0, "Pile A", "Pile B"], [0.44, "Pile B", "Tas partagé"], [0.85]]
          : [
              [0, "Pile B", "Tas partagé"],
              [0.69, "Tas partagé", "Pile A"],
            ];
    case "interblocage":
      return p === 3
        ? [[0, "Alice", "A"], [0.45, "Alice", "A", "B"], [0.95]]
        : [];
    case "pagination":
      return p === 1
        ? [
            [0, "Adresse virtuelle · 5 000"],
            [0.36, "4 096 octets", "904 octets"],
          ]
        : [
            [0, "Page 1"],
            [0.35, "Page 1", "1 → 6"],
            [0.67, "1 → 6", "Cadre 6"],
          ];
    case "defaut-de-page":
      return p === 1
        ? [
            [0, "CPU"],
            [0.48, "CPU", "Cadre 4", "Page 7"],
          ]
        : p === 2
          ? [
              [0, "Page 7", "Cadre 4"],
              [0.43, "Page 7", "Disque"],
            ]
          : [
              [0, "Disque"],
              [0.4, "Cadre 4", "Page 2"],
              [0.65, "Page 2", "CPU"],
            ];
    case "interruptions":
      return p === 1
        ? [
            [0, "A"],
            [0.48, "A", "CPU"],
            [0.88, "CPU"],
          ]
        : p === 2
          ? [
              [0, "CPU"],
              [0.54, "CPU", "File"],
            ]
          : [
              [0, "File"],
              [0.5, "Éditeur", "File"],
              [0.86, "Éditeur"],
            ];
    case "dma":
      return p === 1
        ? [
            [0, "CPU", "RAM"],
            [0.57, "CPU", "SSD"],
          ]
        : p === 2
          ? [
              [0, "SSD", "RAM"],
              [0.85, "RAM"],
            ]
          : [
              [0, "SSD"],
              [0.37, "CPU", "SSD"],
              [0.55, "CPU", "RAM"],
            ];
    case "inodes": {
      const path = ["/", "docs", "plan.txt", "Bloc 81"];
      return [
        [0, path[i]],
        [0.36, path[i], path[p]],
        [0.92, path[p]],
      ];
    }
    case "privileges":
      return [
        [0, "Serveur"],
        [0.22, "Serveur", ["Pages", "Journal", "Secrets"][i]],
      ];
    case "lecture":
      return p === 1
        ? [
            [0, "Lecteur"],
            [0.44, "Lecteur", "Noyau"],
          ]
        : p === 2
          ? [
              [0, "Cache"],
              [0.37, "Pilote", "Cache"],
              [0.66, "Disque", "Pilote"],
            ]
          : [
              [0, "Disque"],
              [0.28, "Disque", "Cache"],
              [0.55, "Cache", "Lecteur"],
              [0.92, "Lecteur"],
            ];
    default:
      return [];
  }
}
