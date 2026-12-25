// One clock for the CPU, peripheral transfers and user-space messages.
export const duration = 12;
export const slice = 2;
export const appRoutes = [
  "M-33 441L103 381L103 320L285 218L400 263",
  "M29 476L121 395L121 330L298 231L400 263",
  "M91 511L139 404L139 340L311 244L400 263",
];
const disk = "M400 263L539 339";
const ram = "M400 263L232 344";
const display = "M400 263L595 328";
const audio = "M400 263L568 359";
export type Transfer = {
  path: string;
  at: number;
  seconds: number;
  label: string;
  kind: "call" | "data" | "ok" | "error" | "cpu";
  reverse?: boolean;
};
const transfer = (
  path: string,
  at: number,
  seconds: number,
  label: string,
  kind: Transfer["kind"] = "call",
  reverse = false,
): Transfer => ({ path, at, seconds, label, kind, reverse });

export function receiver(signal: Transfer) {
  if (signal.kind === "cpu") return ".cpu-unit";
  if (signal.path === ram) return ".ram-unit";
  if ([audio, disk, display].includes(signal.path)) return ".io-unit";
  return ".kernel-unit";
}

const overview = [
  transfer(appRoutes[0], 0, 1.85, "read()"),
  transfer(disk, 1.85, 0.85, "lecture"),
  transfer(appRoutes[1], 2.15, 1.9, "play()"),
  transfer(disk, 2.75, 1, "données", "data", true),
  transfer(ram, 3.8, 0.85, "octets", "data"),
  transfer(audio, 4.2, 1, "audio", "data"),
  transfer(appRoutes[0], 4.7, 1.8, "photo.jpg", "data", true),
  transfer(appRoutes[1], 5.75, 1.8, "OK", "ok", true),
  transfer(appRoutes[2], 6.55, 1.85, "write()"),
  transfer(display, 7.05, 1.1, "pixels", "data"),
  transfer(ram, 8.5, 0.85, "texte", "data"),
  transfer(appRoutes[2], 9.45, 1.95, "OK", "ok", true),
  transfer(audio, 10.3, 1.45, "audio", "data"),
];
const layers = [
  transfer(appRoutes[0], 0, 1.9, "open()"),
  transfer(appRoutes[0], 2, 1.85, "fd 3", "ok", true),
  transfer(appRoutes[1], 2.7, 2, "play()"),
  transfer(audio, 4.8, 0.95, "audio", "data"),
  transfer(appRoutes[1], 5.85, 1.85, "OK", "ok", true),
  transfer(appRoutes[2], 6.7, 1.9, "read()"),
  transfer(ram, 8.7, 0.95, "texte", "data", true),
  transfer(appRoutes[2], 9.75, 2, "texte", "data", true),
];
const access = [
  transfer(appRoutes[0], 0, 1.45, "open()"),
  transfer(appRoutes[0], 1.6, 1.45, "fd 3", "ok", true),
  transfer(appRoutes[0], 3.2, 1.45, "read()"),
  transfer(disk, 4.65, 0.85, "lecture"),
  transfer(disk, 5.6, 0.9, "données", "data", true),
  transfer(appRoutes[0], 6.55, 1.65, "4 096 octets", "data", true),
  transfer(appRoutes[0], 8.55, 1.45, "open()"),
  transfer(appRoutes[0], 10.1, 1.65, "refus", "error", true),
];
const io = [
  transfer("M470 431L400 263", 0.1, 1.6, "Touche A"),
  transfer("M400 263L656 295", 2, 1.6, "A", "data"),
  transfer("M400 263L563 363", 5, 1.3, "lecture"),
  transfer("M563 363L400 263", 6.4, 1.45, "photo.jpg", "data"),
  transfer(ram, 7.9, 1, "octets", "data"),
  transfer("M400 263L656 295", 9.1, 1.65, "pixels", "data"),
];
const scheduling = Array.from({ length: duration / slice }, (_, i) =>
  transfer(
    "M585 148L400 251L400 139",
    i * slice,
    1.12,
    "P" + ((i % 3) + 1),
    "cpu",
  ),
);
const dispatch = Array.from({ length: duration / slice }, (_, i) =>
  transfer(
    "M400 196L400 113",
    i * slice + 0.2,
    1.45,
    "P" + ((i % 3) + 1),
    "cpu",
  ),
);
export const flows = [
  [...overview, ...dispatch],
  [...layers, ...dispatch],
  access,
  scheduling,
  [],
  io,
  [],
];
const captions = [
  [
    "Le navigateur demande une photo. Le noyau sollicite le disque.",
    "La photo arrive en mémoire pendant que le lecteur envoie du son.",
    "Le navigateur affiche la photo. L’éditeur peut aussi travailler.",
    "Le noyau confirme l’écriture à l’éditeur. La musique continue.",
  ],
  [
    "Le navigateur demande l’ouverture du fichier au noyau.",
    "Le lecteur audio confie le son au système.",
    "Le noyau répond au lecteur pendant que l’éditeur demande du texte.",
    "Le noyau renvoie le texte à l’éditeur.",
  ],
  [
    "Le noyau autorise l’ouverture et renvoie le descripteur 3.",
    "Le navigateur demande 4 096 octets avec read.",
    "Les octets de la photo reviennent au navigateur.",
    "Deuxième essai, sans permission. L’ouverture échoue avant la lecture.",
  ],
];
export function describe(step: number, time: number) {
  const turn = Math.floor(time / slice) % 3;
  if (step <= 3) return captions[step - 1][Math.min(3, Math.floor(time / 3))];
  if (step === 4)
    return `P${turn + 1} reçoit une tranche de CPU. P${((turn + 1) % 3) + 1} puis P${((turn + 2) % 3) + 1} attendent.`;
  if (step === 5)
    return time % 6 < 3
      ? "P2 écrit dans son propre cadre. L’accès est autorisé."
      : "P2 tente d’écrire dans un cadre privé de P1. L’accès est bloqué.";
  if (step === 6)
    return time < 5
      ? "Le clavier signale une touche. L’application fait afficher « A »."
      : time < 9
        ? "Le noyau transfère la photo du disque vers la mémoire."
        : "L’application décode les données et demande l’affichage de la photo.";
  return "";
}
