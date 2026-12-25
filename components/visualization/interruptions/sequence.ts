// Seconds in a single slowed-down keystroke, shared by all seven shots.
const overview = "-12 -10 744 496";
export const shots = [
  { view: overview, start: 0, end: 15 },
  { view: "-78 53 642 428", start: 1, end: 3.7 },
  { view: "-17 -12 552 368", start: 3, end: 5.6 },
  { view: "126 -10 450 300", start: 4.4, end: 7.3 },
  { view: "-10 -11 519 346", start: 6.6, end: 9.4 },
  { view: "150 -10 606 404", start: 9, end: 15 },
  { view: overview, start: 0, end: 15 },
];
export const wires = {
  key: "M123 278L63 262Q46 252 46 232V204Q46 193 65 183L100 163",
  signal: "M131 146L188 115L332 195",
  read: "M129 162L218 212L266 202",
  memory: "M353 172V98",
  display: "M419 232L486 269",
};
export const packets = [
  { wire: "key", at: 2, end: 3.4, label: "A" },
  { wire: "signal", at: 3.6, end: 5, label: "⚡" },
  { wire: "memory", at: 5, end: 6.5, label: "3" },
  { wire: "read", at: 7, end: 8.8, label: "A" },
  { wire: "display", at: 9.4, end: 11, label: "a" },
  { wire: "memory", at: 11.6, end: 12.6, label: "3", reverse: true },
] as const;

export function inspect(t: number) {
  const count = t < 2.5 ? 1 : t < 4.9 ? 2 : t < 13 ? 3 : t < 14 ? 4 : 5;
  const paused = t >= 5 && t < 12.6;
  const saved = t >= 6.5 && t < 12.6;
  const pending = t >= 3.4 && t < 8.8;
  const text = t < 11 ? "Pand" : "Panda";
  const cpu = !paused
    ? "Compter"
    : t < 6.5
      ? "Sauvegarder"
      : t < 9.4
        ? "Lire la touche"
        : t < 11.6
          ? "Écrire"
          : "Reprendre";
  const caption =
    t < 1.6
      ? "Le compteur avance. Il manque un a pour finir « Panda »."
      : t < 2
        ? "La touche A descend et ferme le contact."
        : t < 3.4
          ? "Le clavier transmet la frappe. Le compteur continue d’avancer."
          : t < 5
            ? "Le contrôleur envoie une alerte. Le processeur termine son addition."
            : t < 6.5
              ? "Le compteur s’arrête à 3. Le système garde la place du programme."
              : t < 7
                ? "La place est gardée. Le processeur peut s’occuper du clavier."
                : t < 8.8
                  ? "Le noyau lit la frappe dans le contrôleur. Le compteur reste à 3."
                  : t < 9.4
                    ? "Le système a reconnu la touche A. Il transmet la frappe à l’éditeur."
                    : t < 11
                      ? "L’éditeur ajoute un a minuscule à la suite de « Pand »."
                      : t < 11.6
                        ? "Le mot « Panda » est complet."
                        : t < 12.6
                          ? "Le processeur retrouve le 3 et l’instruction suivante."
                          : t < 14
                            ? "Le calcul reprend là où il s’était arrêté. Trois plus un font quatre."
                            : "Le compteur atteint 5. La lettre est toujours là.";
  return { count, paused, saved, pending, text, cpu, caption };
}
