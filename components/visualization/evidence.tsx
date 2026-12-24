"use client";

import { useImperativeHandle, useState, type Ref } from "react";
import type { storyboard } from "../course/storyboard";

type Story = ReturnType<typeof storyboard>;
const orange = "#ffb079",
  blue = "#96cbe5",
  green = "#b2da99",
  red = "#ff9487",
  violet = "#ceafe6",
  paper = "#f4e5d5",
  muted = "#b4a69d",
  rail = "#473d37",
  dark = "#292420";
const colors = [orange, blue, green, violet];
const ramp = (t: number, a = 0, b = 1) =>
  Math.max(0, Math.min(1, (t - a) / (b - a)));
const list = (n: number) => Array.from({ length: n }, (_, i) => i);
function label(
  x: number,
  y: number,
  value: string | number,
  color = paper,
  size = 16,
  anchor: "start" | "middle" | "end" = "middle",
) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      dominantBaseline="central"
      fontSize={size}
      fontWeight={600}
      fill={color}
    >
      {value}
    </text>
  );
}
function box(x: number, y: number, w: number, h: number, color: string, r = 5) {
  return <rect x={x} y={y} width={w} height={h} rx={r} fill={color} />;
}
function tile(
  x: number,
  y: number,
  w: number,
  text: string,
  color: string,
  selected = true,
) {
  return (
    <g>
      {box(x, y, w, 30, selected ? color : rail)}
      {label(
        x + w / 2,
        y + 15,
        text,
        selected ? dark : muted,
        Math.min(16, (w * 1.58) / text.length),
      )}
    </g>
  );
}
function cells(
  x: number,
  y: number,
  n: number,
  filled: number,
  width: number,
  color: string,
) {
  const stride = width / n;
  return (
    <g>
      {list(n).map((i) => (
        <g key={i}>
          {box(x + stride * i, y, stride - 3, 20, rail, 3)}
          {box(
            x + stride * i,
            y,
            (stride - 3) * ramp(filled - i),
            20,
            color,
            3,
          )}
        </g>
      ))}
    </g>
  );
}
type Lane = [name: string, span: number, color: string];
function bar(
  y: number,
  legend: string,
  spans: Lane[],
  time: number,
  max: number,
) {
  const unit = 366 / max;
  let start = 0;
  return (
    <g>
      {label(10, y + 14, legend, paper, 15, "start")}
      {spans.map(([name, length, color], i) => {
        const x = 102 + start * unit,
          width = length * unit - 2,
          fill = ramp(time, start, start + length);
        start += length;
        return (
          <g key={i}>
            {box(x, y, width, 28, rail, 4)}
            {box(x, y, width * fill, 28, color, 4)}
            {label(
              x + width / 2,
              y + 14,
              name,
              fill > 0.5 ? dark : paper,
              Math.min(15, (width * 1.6) / name.length),
            )}
          </g>
        );
      })}
      <path
        d={`M${102 + Math.min(time, max) * unit} ${y - 3}v34`}
        stroke={paper}
        strokeWidth="2"
      />
    </g>
  );
}
function phases(
  t: number,
  names: string[],
  times: number[],
  result: string,
  fail = false,
) {
  const span = 464 / names.length;
  return (
    <>
      {names.map((name, i) => {
        const progress = ramp(t, times[i], times[i + 1] ?? 0.97);
        const active = t >= times[i],
          color = i === names.length - 1 ? (fail ? red : green) : colors[i % 4];
        return (
          <g key={i}>
            {tile(10 + i * span, 10, span - 16, name, color, active)}
            {box(10 + i * span, 46, span - 16, 4, rail)}
            {box(10 + i * span, 46, (span - 16) * progress, 4, color)}
            {i < names.length - 1 &&
              label(2 + (i + 1) * span, 25, "›", active ? paper : rail, 22)}
          </g>
        );
      })}
      <g opacity={ramp(t, times.at(-1)! - 0.06, times.at(-1)! + 0.04)}>
        {label(234, 73, result, fail ? red : green, 17)}
      </g>
    </>
  );
}
function timeline(
  trace: NonNullable<Story["trace"]>,
  focus: Story["focus"],
  t: number,
) {
  const total = Number(trace.at(-1)![0]),
    time = t * total;
  const durations = [0, 0, 0, 0];
  let start = 0;
  return (
    <>
      {trace.map(([end, id], i) => {
        const until = Number(end),
          job = Number(String(id)[1]) - 1,
          span = until - start;
        const x = 12 + (444 * start) / total,
          w = (444 * span) / total - 2,
          progress = ramp(time, start, until);
        durations[job] += span * progress;
        start = until;
        return (
          <g key={i}>
            {box(x, 23, w, 28, rail, 3)}
            {box(x, 23, w * progress, 28, colors[job], 3)}
            {label(
              x + w / 2,
              37,
              String(id).slice(0, 2),
              progress > 0.48 ? dark : paper,
              14,
            )}
            {label(x + w, 11, until, muted, 12)}
          </g>
        );
      })}
      {total === 18 && (
        <path
          d={`M${12 + focus[0] * 444} 56H${12 + focus[1] * 444}`}
          stroke={orange}
          strokeWidth="3"
        />
      )}
      {label(12, 11, 0, muted, 12)}
      <path d={`M${12 + 444 * t} 18v37`} stroke={paper} strokeWidth="2" />
      {(total === 18 ? [8, 4, 5, 1] : [7, 4, 1]).map((length, i) => {
        const span = total === 18 ? 112 : 148;
        const remaining = Math.max(0, Math.ceil(length - durations[i] - 1e-6));
        const pending =
          total === 18 ? i === 3 && time < 10 : i === 2 && time < 1;
        return (
          <g key={i}>
            {label(
              12 + i * span,
              73,
              `P${i + 1}  ${pending ? "…" : remaining ? remaining + " ms" : "✓"}`,
              pending ? muted : colors[i],
              14,
              "start",
            )}
            {box(12 + i * span, 85, span - 12, 4, rail)}
            {!pending &&
              box(
                12 + i * span,
                85,
                ((span - 12) * remaining) / length,
                4,
                colors[i],
              )}
          </g>
        );
      })}
    </>
  );
}
function panel(slug: string, p: number, t: number, story: Story) {
  const s = p - 1;
  if (story.trace) return timeline(story.trace, story.focus, t);
  switch (slug) {
    case "demarrage": {
      const active =
        s + Number(t >= [0.89, 0.89, 0.45][s]) + Number(s === 2 && t >= 0.98);
      return (
        <>
          {["UEFI", "Chargeur", "Noyau", "PID 1", "Session"].map((name, i) => (
            <g key={name}>
              {tile(
                10 + i * 92,
                9,
                82,
                name,
                i < active ? green : orange,
                i <= active,
              )}
              {i < 4 && label(97 + i * 92, 24, "›", muted)}
            </g>
          ))}
          {s === 1 ? (
            <>
              {label(14, 66, "RAM", blue, 16, "start")}
              {cells(72, 56, 16, 16 * ramp(t, 0.08, 0.89), 386, blue)}
            </>
          ) : (
            <>
              {box(12, 52, 444, 30, "#181715")}
              {label(
                21,
                67,
                s === 0
                  ? t < 0.89
                    ? "› Recherche du disque…"
                    : "✓ Chargeur trouvé"
                  : t < 0.45
                    ? "› Initialisation…"
                    : t < 0.98
                      ? "› Services en cours…"
                      : "✓ Connexion prête",
                green,
                16,
                "start",
              )}
            </>
          )}
        </>
      );
    }
    case "appels-systeme": {
      if (p === 2)
        return phases(
          t,
          ["Descripteur", "Lecture", "Tampon"],
          [0, 0.4, 0.72],
          "✓ Copie autorisée",
        );
      const bytes = p === 1 ? 0 : 32 * ramp(t, 0.6, 0.97);
      return (
        <>
          {label(12, 18, "read(100)", orange, 17, "start")}
          {label(
            454,
            18,
            p === 1
              ? t < 0.55
                ? "Utilisateur"
                : "Noyau"
              : `${Math.floor(bytes)} octets reçus`,
            green,
            16,
            "end",
          )}
          {cells(14, 36, 25, bytes / 4, 444, green)}
          {label(12, 74, "0", muted, 14, "start")}
          {p === 3 && label(155, 74, "↑ fin du fichier", orange, 15)}
          {label(452, 74, "100 octets demandés", paper, 14, "end")}
        </>
      );
    }
    case "etats": {
      const elapsed = [2, 5, 13][s];
      const time =
        [0, 2, 5][s] +
        (elapsed - [0, 2, 5][s]) * ramp(t, 0, p === 3 ? 0.4 : 0.88);
      return (
        <>
          {bar(
            9,
            "Tâche",
            [
              ["Prête", 2, blue],
              ["Active", 3, green],
              ["Bloquée", 8, orange],
            ],
            time,
            13,
          )}
          {bar(
            47,
            "CPU",
            [
              ["Autre", 2, violet],
              ["Tâche", 3, green],
              ["Autre tâche", 8, violet],
            ],
            time,
            13,
          )}
          {label(
            282,
            86,
            p === 3 && t >= 0.4
              ? "Paquet reçu → prête"
              : time.toFixed(1).replace(".", ",") + " ms",
            paper,
            13,
          )}
        </>
      );
    }
    case "threads": {
      const lines =
        p === 1 ? 0 : list(8).filter((i) => t >= 0.42 + i * 0.055).length;
      return (
        <>
          {label(12, 19, "A · clic", blue, 16, "start")}
          {label(12, 51, "B · image", orange, 16, "start")}
          {box(110, 10, 174, 18, rail)}
          {box(
            110 + 152 * (p === 1 ? ramp(t, 0.08, 0.89) : t),
            10,
            22,
            18,
            blue,
          )}
          {cells(110, 41, 8, lines, 178, orange)}
          {label(
            12,
            78,
            p === 1
              ? "Pile A  ·  x, y"
              : lines < 8
                ? "Décodage…"
                : p === 2
                  ? "8 lignes en RAM"
                  : t < 0.98
                    ? "Tampon prêt"
                    : "✓ Image affichée",
            paper,
            15,
            "start",
          )}
          {box(316, 9, 130, 74, rail)}
          {list(8).map((i) => (
            <g key={i} opacity={i < lines ? 1 : 0}>
              {box(320, 13 + i * 8.4, 122, 8.4, i < 4 ? blue : green, 0)}
              {box(
                375 - i * 6,
                13 + i * 8.4,
                12 + i * 11,
                8.4,
                i < 3 ? paper : "#627877",
                0,
              )}
            </g>
          ))}
          {p === 3 && t >= 0.98 && (
            <rect
              x="316"
              y="9"
              width="130"
              height="74"
              rx="6"
              fill="none"
              stroke={green}
              strokeWidth="3"
            />
          )}
        </>
      );
    }
    case "bases": {
      const end = [2, 5, 9][s],
        elapsed = end * ramp(t, 0, 0.9);
      return (
        <>
          {bar(
            14,
            "Horloge",
            [
              ["Avant", 2, muted],
              ["Attente", 3, blue],
              ["Calcul", 4, green],
            ],
            elapsed,
            9,
          )}
          {[0, 2, 5, 9].map((v) => (
            <g key={v}>{label(102 + (v * 366) / 9, 53, v, muted, 13)}</g>
          ))}
          {label(
            234,
            76,
            t >= 0.9
              ? [
                  "Arrivée à 2 ms",
                  "Réponse   5 − 2 = 3 ms",
                  "Séjour   3 + 4 = 7 ms",
                ][s]
              : elapsed.toFixed(1).replace(".", ",") + " ms",
            orange,
            17,
          )}
        </>
      );
    }
    case "tourniquet": {
      if (p === 3)
        return phases(
          t,
          ["A · B", "Urgence", "CPU"],
          [0, 0.2, 0.85],
          "Priorité haute → première",
        );
      const time =
        p === 1
          ? 2 * ramp(t, 0.35, 0.65)
          : 2 + 2 * ramp(t, 0.23, 0.49) + 3 * ramp(t, 0.68, 1);
      return (
        <>
          {bar(
            10,
            "CPU",
            [
              ["A", 2, orange],
              ["B", 2, blue],
              ["A", 2, orange],
              ["A", 1, orange],
            ],
            time,
            7,
          )}
          {label(12, 62, "Reste", muted, 16, "start")}
          {label(118, 62, "A", orange)}
          {cells(
            134,
            52,
            5,
            5 - Math.min(2, time) - Math.max(0, time - 4),
            176,
            orange,
          )}
          {label(350, 62, "B", blue)}
          {cells(368, 52, 2, 2 - 2 * ramp(time, 2, 4), 84, blue)}
        </>
      );
    }
    case "multicoeur": {
      const first = p === 1 ? 12 : 8,
        other = [4, 8, 9][s];
      const time = 12 * ramp(t, 0, 1);
      return (
        <>
          {bar(
            6,
            "Cœur 1",
            [
              ["4 ms", 4, blue],
              ["4 ms", 4, blue],
              ...(p === 1 ? [["4 ms", 4, orange] as Lane] : []),
            ],
            time,
            12,
          )}
          {bar(
            42,
            "Cœur 2",
            [
              ["4 ms", 4, green],
              ...(p === 1
                ? [["Inactif", 8, muted] as Lane]
                : [["4 ms", 4, orange] as Lane]),
              ...(p === 3 ? [["+1", 1, red] as Lane] : []),
            ],
            time,
            12,
          )}
          {label(
            234,
            83,
            `Fin du lot  ·  ${Math.max(first, other)} ms`,
            paper,
            14,
          )}
        </>
      );
    }
    case "mutex": {
      const locked = p === 3,
        first = t >= 0.46,
        second = t >= 0.91;
      return (
        <>
          {tile(
            13,
            9,
            129,
            p === 1 ? (t < 0.65 ? "A lit…" : "A lit 7") : "A   7 + 1",
            blue,
          )}
          {tile(
            158,
            9,
            148,
            p === 1
              ? "Valeur   7"
              : !first
                ? "Valeur   7"
                : locked && second
                  ? "Valeur   9"
                  : "Valeur   8",
            second && !locked && p === 2 ? red : paper,
          )}
          {tile(
            322,
            9,
            133,
            p === 1
              ? t < 0.88
                ? "B lit…"
                : "B lit 7"
              : locked && !first
                ? "B attend"
                : locked
                  ? "B   8 + 1"
                  : "B   7 + 1",
            violet,
            !locked || first,
          )}
          {p === 1 ? (
            <>
              {label(234, 65, t >= 0.88 ? "7  =  7" : "Lecture partagée", blue)}
            </>
          ) : (
            <>
              {cells(
                14,
                54,
                9,
                7 + Number(first) + Number(locked && second),
                270,
                green,
              )}
              {label(
                450,
                65,
                !second ? "Objectif  9" : locked ? "9 / 9  ✓" : "8 / 9   −1",
                second && !locked ? red : green,
                17,
                "end",
              )}
            </>
          )}
        </>
      );
    }
    case "interblocage": {
      const cycle = p === 2 && t > 0.56;
      return (
        <>
          {tile(12, 9, 112, "Alice", orange)}
          {tile(344, 9, 112, "Bob", blue)}
          {tile(
            12,
            52,
            112,
            p === 3 && t > 0.9 ? "A + B  ✓" : "Scanner A",
            orange,
            p === 1 ? t >= 0.33 : p !== 3 || t > 0.47,
          )}
          {tile(
            344,
            52,
            112,
            p === 3 ? "Attend A" : "Imprimante B",
            blue,
            p === 1 ? t >= 0.68 : p !== 3,
          )}
          {p === 2 ? (
            <>
              <path
                d="M130 20H333l-10 -7m10 7 -10 7"
                stroke={red}
                fill="none"
                strokeWidth="3"
              />
              {cycle && (
                <path
                  d="M336 69H133l10 -7m-10 7 10 7"
                  stroke={red}
                  fill="none"
                  strokeWidth="3"
                />
              )}
              {label(234, 45, cycle ? "✕  Cycle bloqué" : "Attend B", red)}
            </>
          ) : (
            label(
              234,
              44,
              p === 1
                ? t < 0.68
                  ? "Réservation…"
                  : "Accès exclusif"
                : "A puis B",
              green,
            )
          )}
        </>
      );
    }
    case "pagination": {
      const physical = p > 1 && t > 0.56;
      const base = physical ? 24576 : 4096;
      const x = 14 + 440 * (904 / 4096);
      return (
        <>
          {label(
            14,
            16,
            physical ? "Cadre 6" : "Page 1",
            physical ? green : blue,
            17,
            "start",
          )}
          {label(
            454,
            16,
            p === 2
              ? "Page 1  →  Cadre 6"
              : physical
                ? "24 576 + 904 = 25 480"
                : "4 096 + 904 = 5 000",
            paper,
            16,
            "end",
          )}
          {box(14, 35, 440, 19, physical ? green : blue)}
          {box(
            14,
            35,
            (x - 14) * ramp(t, 0, p === 1 ? 0.88 : 0.27),
            19,
            orange,
          )}
          <path d={`M${x} 26v38`} stroke={dark} strokeWidth="3" />
          {label(14, 73, base, muted, 15, "start")}
          {label(x, 73, "+904", orange)}
          {label(454, 73, base + 4095, muted, 15, "end")}
        </>
      );
    }
    case "defaut-de-page": {
      const empty = (p === 2 && t > 0.95) || (p === 3 && t < 0.57),
        loaded = p === 3 && !empty;
      return (
        <>
          {label(10, 19, "RAM", blue, 16, "start")}
          {[2, 3, 4, 5, 6].map((v, i) => (
            <g key={v}>
              {tile(
                74 + i * 77,
                4,
                72,
                "C" + v,
                p === 1 && t > 0.85 ? red : v === 4 ? orange : muted,
                p === 1 ? Math.min(4, Math.floor(t * 6)) === i : v === 4,
              )}
            </g>
          ))}
          {tile(10, 51, 130, "Page 2", loaded ? green : red)}
          {label(
            231,
            66,
            loaded
              ? "✓ Présente"
              : p === 2
                ? "Sauvegarde"
                : p === 1 && t < 0.85
                  ? "Recherche…"
                  : "Absente",
            loaded ? green : orange,
          )}
          {tile(
            320,
            51,
            137,
            empty ? "C4 vide" : loaded ? "C4  ·  Page 2" : "C4  ·  Page 7",
            loaded ? green : orange,
            !empty,
          )}
        </>
      );
    }
    case "interruptions": {
      if (p === 1)
        return phases(
          t,
          ["Touche A", "IRQ", "CPU"],
          [0, 0.2, 0.86],
          "Programme suspendu",
        );
      if (p === 2)
        return phases(
          t,
          ["Contexte sauvé", "Pilote", "File"],
          [0, 0.35, 0.86],
          "✓ Programme repris",
        );
      return (
        <>
          {tile(12, 8, 117, "Touche A", orange, t < 0.86)}
          {label(15, 66, "AZERTY", blue, 15, "start")}
          {box(161, 8, 292, 73, "#151414")}
          {label(177, 24, "Éditeur actif", muted, 14, "start")}
          {label(177, 54, t < 0.87 ? "▏" : "A▏", paper, 22, "start")}
          {box(140, 23, 12, 3, orange)}
        </>
      );
    }
    case "dma": {
      if (p === 1)
        return phases(
          t,
          ["RAM libre", "Réservation", "Commande"],
          [0, 0.25, 0.84],
          "Adresse + 4 096 octets",
        );
      if (p === 3)
        return phases(
          t,
          ["Fin DMA", "Interruption", "Réveil"],
          [0, 0.52, 0.96],
          "✓ Lecture terminée",
        );
      const n = list(8).filter((i) => t >= 0.51 + i * 0.067).length;
      return (
        <>
          {label(12, 20, "CPU", blue, 16, "start")}
          {bar(5, "", [["Autre programme", 1, blue]], t, 1)}
          {label(12, 60, "RAM", green, 16, "start")}
          {cells(102, 50, 8, n, 356, green)}
          {label(278, 84, "8 × 512 octets", muted, 14)}
        </>
      );
    }
    case "inodes": {
      const names = ["/", "docs", "plan.txt", "Données"],
        values = ["Racine", "Inode 12", "Inode 42", "Bloc 81"];
      return (
        <>
          {names.map((name, i) => {
            const active = i <= s || (i === p && t >= 0.86);
            return (
              <g key={name}>
                {tile(
                  8 + i * 116,
                  10,
                  100,
                  name,
                  i === s ? orange : green,
                  active,
                )}
                {label(
                  58 + i * 116,
                  65,
                  active ? values[i] : "?",
                  active ? paper : muted,
                  16,
                )}
                {i < 3 &&
                  label(116 + i * 116, 24, "›", active ? orange : rail, 20)}
              </g>
            );
          })}
          <path
            d={`M${58 + s * 116} 47h${116 * ramp(t, 0, 0.96)}`}
            stroke={orange}
            strokeWidth="3"
          />
        </>
      );
    }
    case "liens": {
      const plan = p === 1 || t < 0.35,
        copy = p === 1 ? t >= 0.5 : p === 2 || t < 0.68;
      const closed = p === 3 && t > 0.88;
      return (
        <>
          {tile(10, 7, 100, plan ? "plan" : "× plan", orange, plan)}
          {tile(
            10,
            52,
            100,
            copy ? "copie" : p === 1 ? "…" : "× copie",
            blue,
            copy,
          )}
          <path
            d="M110 22L195 44"
            stroke={plan ? orange : rail}
            strokeDasharray={plan ? undefined : "4 5"}
            strokeWidth="3"
          />
          <path
            d="M110 67L195 44"
            stroke={copy ? blue : rail}
            strokeWidth="3"
          />
          {tile(195, 29, 110, "Inode 42", green, !closed)}
          {label(247, 77, `${+plan + +copy} lien(s)`, muted, 14)}
          {label(
            392,
            23,
            p === 2 ? "favori → plan" : p === 3 ? "Lecteur" : "Contenu",
            paper,
            15,
          )}
          {tile(
            328,
            45,
            130,
            p === 2 && !plan
              ? "Lien cassé"
              : closed
                ? "Libéré"
                : p === 3
                  ? "Ouvert"
                  : "Identique",
            p === 2 && !plan ? red : green,
          )}
        </>
      );
    }
    case "permissions": {
      const mask = [6, 4, 0][s];
      return (
        <>
          {label(
            12,
            17,
            ["Propriétaire", "Groupe", "Autres"][s],
            paper,
            16,
            "start",
          )}
          {label(
            453,
            17,
            `640   ·   ${mask}   ·   ${["rw−", "r−−", "−−−"][s]}`,
            orange,
            17,
            "end",
          )}
          {[4, 2, 1].map((bit, i) => {
            const on = !!(bit & mask),
              show = t >= 0.16 + i * 0.22;
            return (
              <g key={bit}>
                {tile(
                  10 + i * 152,
                  46,
                  141,
                  (show ? (on ? "✓ " : "× ") : "") +
                    ["Lire", "Écrire", "Exécuter"][i] +
                    " · " +
                    bit,
                  on ? green : red,
                  show,
                )}
              </g>
            );
          })}
        </>
      );
    }
    case "privileges": {
      const action = ["Lire", "Ajouter", "Ouvrir"][s],
        ok = p !== 3;
      return (
        <>
          {tile(10, 9, 105, "Serveur", blue)}
          {box(126, 22, 192, 4, rail)}
          {box(
            126,
            22,
            192 *
              ramp(t, 0, ok ? 0.89 : 0.55) *
              (ok ? 1 : 1 - ramp(t, 0.55, 1)),
            4,
            ok ? green : red,
          )}
          {tile(
            330,
            9,
            128,
            ["Pages", "Journal", "Secrets"][s],
            ok ? green : red,
            t > 0.55,
          )}
          {label(224, 11, action, muted, 14)}
          {label(
            234,
            65,
            t < 0.55
              ? "Contrôle des droits"
              : p === 1
                ? "✓ Lecture     × Modification"
                : p === 2
                  ? "✓ +1 ligne     × Effacement"
                  : "× Accès refusé",
            ok ? green : red,
            17,
          )}
        </>
      );
    }
    case "machines-virtuelles": {
      return (
        <>
          {label(10, 17, "RAM · 8 Gio", paper, 16, "start")}
          {label(
            452,
            17,
            p === 3 ? "2 + 4 + 2 Gio" : "Deux noyaux distincts",
            muted,
            15,
            "end",
          )}
          {list(8).map((i) => {
            const active =
              p === 3
                ? t >= 0.32 + 0.1 * i
                : i < 2
                  ? p === 1 && t > 0.68
                  : i < 6 && p === 2 && t > 0.68;
            return (
              <g key={i}>
                {tile(
                  11 + 56 * i,
                  35,
                  52,
                  i < 2 ? "A" : i < 6 ? "B" : "—",
                  i < 2 ? orange : i < 6 ? blue : muted,
                  active && i < 6,
                )}
              </g>
            );
          })}
          {label(65, 79, "Linux", orange, 14)}
          {label(235, 79, "FreeBSD", blue, 14)}
          {label(399, 79, "Reste", muted, 14)}
        </>
      );
    }
    case "conteneurs": {
      const shared = p === 3;
      return (
        <>
          {tile(10, 6, 208, "Web · " + (p === 2 ? "512 Mio" : "PID 1"), orange)}
          {tile(250, 6, 208, "API · " + (p === 2 ? "1 Gio" : "PID 1"), blue)}
          {p === 2 ? (
            <>
              {cells(10, 54, 8, 4 * ramp(t, 0, 0.65), 208, orange)}
              {cells(250, 54, 8, 8 * ramp(t, 0.2, 0.85), 208, blue)}
            </>
          ) : (
            <>
              {[114, 354].map((x, i) => (
                <path
                  key={x}
                  d={`M${x} 36v${19 * ramp(t, i * 0.26, 0.71 + i * 0.26)}`}
                  stroke={i ? blue : orange}
                  strokeWidth="4"
                />
              ))}
              {tile(
                10,
                55,
                448,
                shared
                  ? "Un seul noyau Linux"
                  : "Hôte · deux identifiants distincts",
                green,
                t > 0.7,
              )}
            </>
          )}
        </>
      );
    }
    case "lecture": {
      if (p === 1)
        return phases(
          t,
          ["Lecteur", "read", "Noyau"],
          [0, 0.22, 0.86],
          "✓ Descripteur valide",
        );
      const cached = p === 3 && t >= 0.49;
      return (
        <>
          {tile(13, 9, 126, "SSD", orange, p === 3 || t > 0.5)}
          {label(156, 23, "→", muted)}
          {tile(174, 9, 121, "Cache", green, cached)}
          {label(312, 23, "→", muted)}
          {tile(329, 9, 126, "Lecteur", blue, t > 0.94 && p === 3)}
          {cells(174, 53, 6, cached ? 6 : 0, 124, green)}
          {label(76, 64, p === 2 ? "Lecture…" : "DMA", orange)}
          {label(
            391,
            64,
            p === 3 && t > 0.94 ? "✓ Prêt" : "Bloqué",
            p === 3 && t > 0.94 ? green : red,
          )}
        </>
      );
    }
    case "diagnostic": {
      const spans: Lane[] = [
        ["CPU", 2, blue],
        ["SSD", 8, orange],
        ["File", 4, violet],
        ["CPU", 3, blue],
      ];
      return (
        <>
          {bar(6, "17 ms", spans, 17 * t, 17)}
          {p === 3 ? (
            bar(45, "9 ms", [spans[0], spans[2], spans[3]], 17 * t, 17)
          ) : (
            <>
              {label(12, 65, p === 1 ? "CPU" : "Attente", paper, 16, "start")}
              {label(
                265,
                65,
                p === 1 ? "2 + 3 = 5 ms" : "8 + 4 = 12 ms",
                p === 1 ? blue : orange,
                18,
              )}
            </>
          )}
          {p === 3 && label(370, 61, t > 0.53 ? "−8 ms" : "", green, 17)}
        </>
      );
    }
    case "allocation": {
      const path = p < 3 ? [2, 3, 4, 5] : [2, 9, 14, 5];
      if (p === 6) {
        const used = [2, 9, 14, 5, 6, 12, 7];
        return (
          <>
            {list(16).map((i) => (
              <g key={i}>
                {tile(
                  10 + i * 28,
                  14,
                  25,
                  used.includes(i) ? "1" : "0",
                  used.includes(i) ? orange : green,
                  t >= 0.1 + i * 0.049,
                )}
              </g>
            ))}
            {label(
              234,
              66,
              t > 0.84 ? "7 occupés + 9 libres = 16" : "1 occupé     0 libre",
              paper,
            )}
          </>
        );
      }
      return (
        <>
          {path.map((v, i) => {
            const direct = p === 5 || (p === 7 && t > 0.74);
            const hit = direct
              ? i === 2 && t > (p === 5 ? 0.55 : 0.94)
              : t >= 0.11 + i * 0.19;
            return (
              <g key={v}>
                {tile(
                  12 + i * 115,
                  8,
                  100,
                  p === 4 ? `FAT [${v}]` : p === 1 ? "4 Kio" : "Bloc " + v,
                  orange,
                  hit,
                )}
                {p === 1
                  ? cells(
                      14 + i * 115,
                      54,
                      4,
                      hit ? (i === 3 ? 2 : 4) : 0,
                      100,
                      blue,
                    )
                  : label(
                      62 + i * 115,
                      64,
                      p === 4
                        ? String(path[i + 1] ?? "Fin")
                        : direct
                          ? i === 2
                            ? "↑ Index 3"
                            : ""
                          : i + 1 + "",
                      hit ? orange : muted,
                    )}
                {!direct &&
                  i < 3 &&
                  label(119 + i * 115, 23, "›", hit ? orange : rail, 20)}
              </g>
            );
          })}
          {p === 7 &&
            label(
              234,
              85,
              "Séquence 2 → 9 → 14     ·     Index → 14",
              green,
              14,
            )}
        </>
      );
    }
    default:
      return null;
  }
}

export type Display = { seek: (t: number) => void };
export function Evidence({
  slug,
  position,
  story,
  ref,
}: {
  slug: string;
  position: number;
  story: Story;
  ref: Ref<Display>;
}) {
  const [tick, set] = useState(0);
  useImperativeHandle(
    ref,
    () => ({ seek: (t) => set(Math.round(t * 1000)) }),
    [],
  );
  return (
    <svg
      data-evidence=""
      viewBox="0 0 468 94"
      aria-hidden="true"
      className="mx-auto block w-full max-w-[560px] rounded-xl bg-white/[.035]"
    >
      {panel(slug, position, tick / 1000, story)}
    </svg>
  );
}
