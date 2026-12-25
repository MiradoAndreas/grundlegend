"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { inspect } from "./sequence";

const State = createContext(inspect(0));
export const SetTime = createContext<(t: number) => void>(() => {});

export function InterruptClock({ children }: { children: ReactNode }) {
  const [time, setTime] = useState(0);
  return (
    <SetTime.Provider value={setTime}>
      <State.Provider value={inspect(time)}>{children}</State.Provider>
    </SetTime.Provider>
  );
}

export function InterruptGuide({ step }: { step: number }) {
  const { count, paused, saved, pending, text, cpu } = useContext(State);
  const rows = [
    ["Compteur", count + (paused ? " · en pause" : " / 5")],
    ["Éditeur", text + "▏"],
    ["Contrôleur", pending ? "Touche A" : "En attente"],
    ["Processeur", cpu],
    ["Marque-page", saved ? "3 · ajouter 1" : "—"],
  ];
  const visible = [
    [0, 1],
    [2, 0],
    [2, 3],
    [0, 4],
    [2, 3],
    [1, 0],
  ][step - 1];
  return (
    <div className="system-guide">
      <dl>
        {visible.map((i) => (
          <div key={i}>
            <dt>{rows[i][0]}</dt>
            <dd>{rows[i][1]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
