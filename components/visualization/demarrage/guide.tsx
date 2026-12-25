"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
import { inspect, services } from "./sequence";
export const BootTime = createContext(0);
export const Publish = createContext<(time: number) => void>(() => {});
export function BootClock({ children }: { children: ReactNode }) {
  const [time, setTime] = useState(0);
  return (
    <Publish.Provider value={setTime}>
      <BootTime.Provider value={time}>{children}</BootTime.Provider>
    </Publish.Provider>
  );
}
export function BootGuide({ step }: { step: number }) {
  const t = useContext(BootTime);
  const { stage, powered, desktop, ready, blocks } = inspect(t);
  const rows = [
    [
      ["Étape en cours", stage],
      ["Session", desktop ? "Ouverte" : "Fermée"],
    ],
    [
      ["Ventilateur", powered ? "En marche" : "À l’arrêt"],
      ["Processeur", t >= 2.5 ? "Actif" : "En attente"],
    ],
    [
      ["RAM", t >= 5 ? "Prête" : "Préparation"],
      ["SSD", t >= 6 ? "GRUB lancé" : t >= 5 ? "Détection" : "En attente"],
    ],
    [
      ["Noyau", blocks >= 3 ? "En mémoire" : "Copie en cours"],
      [
        "Outils",
        blocks === 4
          ? "En mémoire"
          : blocks === 3
            ? "Copie en cours"
            : "En attente",
      ],
    ],
    services.map((s) => [
      s.name,
      t >= s.end ? "Prêt" : t >= s.start ? "Démarrage" : "En attente",
    ]),
    [
      ["Linux", ready ? "En marche" : "Démarrage"],
      [
        "Session de Léa",
        desktop ? "Ouverte" : t >= 18 ? "Vérification" : "Fermée",
      ],
    ],
  ][step - 1];
  return (
    <div className="system-guide">
      <dl>
        {rows.map(([name, state]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{state}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
