const overview = "0 0 720 480";
export const shots = [
  { view: overview, start: 0, end: 18 },
  { view: "-18 -9 540 360", start: 0, end: 4 },
  { view: "-12 -10 546 364", start: 3.6, end: 6.4 },
  { view: "-91 0 720 480", start: 6, end: 10 },
  { view: "-6 -6 732 488", start: 10, end: 13.8 },
  { view: overview, start: 13, end: 18 },
  { view: overview, start: 0, end: 18 },
];
export const paths = {
  call: "M222 137H324",
  write: "M370 196V251L210 325",
  fault: "M202 211L287 259H384L448 300",
  trap: "M459 300L539 275V226L467 186",
};
export const events = [
  { wire: "call", start: 4, end: 5, kind: "save" },
  { wire: "write", start: 6, end: 8, kind: "flower" },
  { wire: "call", start: 8, end: 9, kind: "ok", reverse: true },
  { wire: "fault", start: 10, end: 12, kind: "paint" },
  { wire: "trap", start: 12, end: 13, kind: "error" },
  { wire: "call", start: 14, end: 15, kind: "error", reverse: true },
] as const;
export function inspect(t: number) {
  const stopped = t >= 15;
  const kernel = (t >= 5 && t < 9) || t >= 12;
  const mode = stopped ? "—" : kernel ? "Noyau" : "Utilisateur";
  const petals = Math.min(6, Math.floor(t * 2));
  const caption =
    t < 3
      ? "Léa ajoute les pétales dans la mémoire de son application."
      : t < 4
        ? "La fleur est terminée. Léa choisit « Enregistrer »."
        : t < 5
          ? "L’application demande au système d’écrire dans son fichier."
          : t < 6
            ? "Le processeur passe en mode noyau pour vérifier la demande."
            : t < 8
              ? "Le noyau accepte la demande et écrit la fleur dans le fichier."
              : t < 9
                ? "Le noyau renvoie une confirmation au programme de dessin."
                : t < 10
                  ? "Retour en mode utilisateur. Le processus porte toujours le numéro 42."
                  : t < 12
                    ? "Un bug dirige le coup de pinceau vers le modèle en lecture seule."
                    : t < 13
                      ? "Le processeur bloque l’écriture et entre en mode noyau."
                      : t < 14
                        ? "Le noyau vérifie les droits. Cette écriture est interdite."
                        : t < 15
                          ? "Linux envoie le signal SIGSEGV au processus 42."
                          : "L’atelier se ferme. Le chronomètre avance et le fichier conserve la fleur.";
  return {
    mode,
    petals,
    stopped,
    kernel,
    action:
      t < 3 || t >= 10
        ? ""
        : t < 4
          ? "Enregistrer"
          : t < 9
            ? "En cours…"
            : "Enregistré",
    saved: t >= 8,
    blocked: t >= 12,
    seconds: Math.floor(t),
    caption,
  };
}
