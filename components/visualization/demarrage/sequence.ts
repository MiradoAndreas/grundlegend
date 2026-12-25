const overview = "0 -4 720 480";
export const shots = [
  { view: overview, start: 0, end: 21 },
  { view: "15 44 360 240", start: 0, end: 3 },
  { view: "-52 77 426 284", start: 2.5, end: 6.6 },
  { view: "-18 116 390 260", start: 6, end: 10.6 },
  { view: "316 26 435 290", start: 10, end: 15.6 },
  { view: "204 32 660 440", start: 15, end: 21 },
  { view: overview, start: 0, end: 21 },
];
export const services = [
  { name: "Son", start: 12, end: 13.6 },
  { name: "Réseau", start: 12.3, end: 14.7 },
  { name: "Connexion", start: 13, end: 15 },
];
export function progress(t: number, start: number, end: number) {
  return Math.min(1, Math.max(0, (t - start) / (end - start)));
}
export function inspect(t: number) {
  const blocks = Math.floor(progress(t, 6, 10) * 4);
  const dots = Math.floor(progress(t, 16, 18) * 6);
  const stage =
    t < 1
      ? "Arrêt"
      : t < 2.5
        ? "Alimentation"
        : t < 6
          ? "UEFI"
          : t < 10
            ? "GRUB"
            : t < 12
              ? "Noyau"
              : t < 15
                ? "Services"
                : t < 19
                  ? "Connexion"
                  : "Bureau";
  const caption =
    t < 1
      ? "Léa appuie sur le bouton de la tour."
      : t < 2.5
        ? "Le courant arrive. Le ventilateur tourne et les voyants s’allument."
        : t < 4
          ? "Le processeur exécute le programme de la puce UEFI."
          : t < 5
            ? "L’UEFI prépare la mémoire vive."
            : t < 6
              ? "L’UEFI repère le SSD et y lance le chargeur GRUB."
              : t < 9
                ? "GRUB copie le noyau Linux du SSD vers la RAM."
                : t < 10
                  ? "Les premiers outils rejoignent le noyau en mémoire."
                  : t < 12
                    ? "Le noyau prend la main et initialise les pilotes du matériel."
                    : t < 15
                      ? "Le premier processus, systemd, lance plusieurs services en parallèle."
                      : t < 16
                        ? "Linux fonctionne. Le gestionnaire de connexion attend Léa."
                        : t < 18
                          ? "Léa saisit son mot de passe. Chaque point masque un caractère."
                          : t < 19
                            ? "Le système vérifie le mot de passe de Léa."
                            : "Léa retrouve son fond d’écran et ses dossiers. Sa session est ouverte.";
  return {
    stage,
    caption,
    blocks,
    dots,
    powered: t >= 1,
    ready: t >= 15,
    desktop: t >= 19,
  };
}
