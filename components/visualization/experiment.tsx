import { useState } from "react";
import type { SceneNode } from "@/lib/db/schema";

type Lab = [
  label: string,
  min: number,
  max: number,
  start: number,
  compute: (n: number) => string,
];
const labs: Record<string, Lab> = {
  "appels-systeme": [
    "Octets demandés",
    1,
    120,
    100,
    (n) => `read renvoie ${Math.min(n, 40)} octets sur les 40 disponibles.`,
  ],
  ordinateur: ["Valeur de A1", 1, 99, 21, (n) => `A1 × 2 = ${2 * n}`],
  "role-du-systeme": [
    "Taille de la photo en mégapixels",
    1,
    24,
    8,
    (n) => `En RVB à 3 octets par pixel, le tampon décodé occupe ${3 * n} Mo.`,
  ],
  "threads-noyau": [
    "Threads noyau sur deux cœurs",
    1,
    4,
    2,
    (n) => `${Math.min(n, 2)} tâche(s) en parallèle sur les trois.`,
  ],
  pools: [
    "Travailleurs sur deux cœurs",
    1,
    6,
    2,
    (n) =>
      `6 images en ${Math.ceil(6 / Math.min(2, n))} s au mieux, à 1 s de CPU par image.`,
  ],
  bases: [
    "Fin de A en ms",
    6,
    24,
    12,
    (n) => `Séjour de ${n - 2} ms · première réponse en 3 ms`,
  ],
  multicoeur: [
    "Calcul audio par période en ms",
    1,
    12,
    3,
    (n) =>
      `${n * 10} % d’un cœur · ${n > 10 ? "échéance impossible sur un cœur" : "période de 10 ms"}`,
  ],
  competition: [
    "Compteur initial",
    0,
    30,
    7,
    (n) =>
      `Deux lectures simultanées → ${n + 1} · deux incréments protégés → ${n + 2}`,
  ],
  semaphores: [
    "Permis disponibles au départ",
    1,
    3,
    2,
    (n) => `${n} en service · ${3 - n} en attente sur trois clients`,
  ],
  fragmentation: [
    "Taille demandée en Mo",
    1,
    10,
    6,
    (n) =>
      n <= 5
        ? "Allocation possible dans le trou de 5 Mo."
        : n <= 8
          ? "Échec dû à la fragmentation externe."
          : "Capacité totale insuffisante.",
  ],
  pagination: [
    "Déplacement dans la page 2",
    0,
    4095,
    808,
    (n) =>
      `Adresse virtuelle ${8192 + n} → physique ${7 * 4096 + n} dans le cadre 7`,
  ],
  tables: [
    "Bits d’index",
    1,
    16,
    10,
    (n) => `${2 ** n} entrées de 4 octets → ${4 * 2 ** n} octets`,
  ],
  ecroulement: [
    "Cadres disponibles",
    2,
    10,
    4,
    (n) =>
      n < 6
        ? `Il manque ${6 - n} cadre(s) pour conserver les deux ensembles.`
        : "Les deux ensembles tiennent en RAM.",
  ],
  disque: [
    "Piste de départ en FCFS",
    0,
    100,
    50,
    (n) => `${n} → 90 → 40 → 60 · ${Math.abs(90 - n) + 70} pistes parcourues`,
  ],
  raid: [
    "Capacité par disque en To",
    1,
    8,
    1,
    (n) => `2 disques en miroir → ${n} To · 3 disques en RAID 5 → ${2 * n} To`,
  ],
  inodes: [
    "Octets lus depuis la position 0",
    1,
    16,
    9,
    (n) => `Prochaine position = ${n} · ${16 - n} octets restants sur 16`,
  ],
  allocation: [
    "Rang logique depuis zéro",
    0,
    2,
    1,
    (n) => `Index[${n}] → bloc physique ${[7, 12, 19][n]}`,
  ],
  permissions: [
    "Droits du groupe",
    0,
    7,
    4,
    (n) =>
      `6${n}0 → rw-${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}--- · écriture ${n & 2 ? "permise" : "refusée"}`,
  ],
  "machines-virtuelles": [
    "vCPU prêts sur quatre cœurs sans SMT",
    1,
    8,
    6,
    (n) => `${Math.min(n, 4)} en cours · ${Math.max(0, n - 4)} en attente`,
  ],
  programme: [
    "Taille du fichier en Kio",
    1,
    32,
    10,
    (n) =>
      `${Math.ceil(n / 4)} lecture(s) de données avec un tampon de 4 Kio, hors test de fin et lectures courtes.`,
  ],
};

function Schedule({ node }: { node: SceneNode }) {
  const runs = Array.from(node.value.matchAll(/([ABC])(\d+)/g));
  const length = runs.reduce((sum, m) => sum + Number(m[2]), 0);
  const [t, setT] = useState(1);
  const order = runs.flatMap((m) => Array(Number(m[2])).fill(m[1]));
  return (
    <div className="experiment">
      <div className="mb-3 flex overflow-hidden rounded-md text-center font-mono text-sm text-black">
        {order.map((job, i) => (
          <span
            key={i}
            className="flex-1 py-1"
            style={{
              opacity: i < t ? 1 : 0.4,
              background:
                job === "A" ? "#ec9766" : job === "B" ? "#f6ce83" : "#8bbbb0",
            }}
          >
            {job}
          </span>
        ))}
      </div>
      <label>
        Temps · {t} ms
        <input
          type="range"
          min={0}
          max={length}
          value={t}
          onChange={(e) => setT(+e.target.value)}
        />
      </label>
      <output>
        {t === length
          ? "Calcul terminé"
          : `CPU de ${t} à ${t + 1} ms · tâche ${order[t]}`}
      </output>
    </div>
  );
}

export function Experiment({
  slug,
  node,
  selected,
}: {
  slug: string;
  node: SceneNode;
  selected: number;
}) {
  const lab = labs[slug];
  const [value, setValue] = useState(lab?.[3] ?? 0);
  if (node.kind === "timeline" && /[ABC]\d/.test(node.value))
    return <Schedule key={selected} node={node} />;
  if (!lab) return null;
  const [label, min, max, , compute] = lab;
  return (
    <div className="experiment">
      <label>
        {label} · {value}
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => setValue(Number(e.target.value))}
        />
      </label>
      <output>{compute(value)}</output>
    </div>
  );
}
