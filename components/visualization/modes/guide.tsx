"use client";
import { createContext, useState, useContext, type ReactNode } from "react";
import { inspect } from "./sequence";
export const Time = createContext(0);
export const Publish = createContext<(t: number) => void>(() => {});
export function ModeClock({ children }: { children: ReactNode }) {
  const [t, set] = useState(0);
  return (
    <Publish.Provider value={set}>
      <Time.Provider value={t}>{children}</Time.Provider>
    </Publish.Provider>
  );
}
export function ModeGuide({ step }: { step: number }) {
  const f = inspect(useContext(Time));
  const rows = [
    ["Atelier", f.stopped ? "Fermé" : "PID 42"],
    ["Chronomètre", f.seconds + " s"],
    ["Mode du processeur", f.mode],
    ["Fleur", f.petals + " / 6 pétales"],
    ["Fichier", f.saved ? "Enregistré" : "Vide"],
    ["Écriture du modèle", f.blocked ? "Bloquée" : "Tentative"],
  ];
  return (
    <div className="system-guide">
      <dl>
        {[
          [0, 1],
          [2, 3, 4],
          [0, 2],
          [0, 2, 4],
          [2, 5],
          [0, 1, 4],
        ][step - 1].map((i) => (
          <div key={i}>
            <dt>{rows[i][0]}</dt>
            <dd>{rows[i][1]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
