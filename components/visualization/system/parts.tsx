import type { ReactNode } from "react";
import { Hardware, Slab } from "../hardware";
import type { SceneNode } from "@/lib/db/schema";

export const colors = ["#e99b72", "#f1cb86", "#e6dfd8"];
export const owners = [1, 1, 2, 0, 3, 1, 2, 2, 3, 0, 3, 1, 2, 0, 3, 0];
const seq = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Device({ kind }: { kind: SceneNode["kind"] }) {
  return <Hardware node={{ kind, label: "", value: "", body: "", goal: "" }} />;
}

export function Base({
  x,
  y,
  label,
  children,
  scale = 1,
}: {
  x: number;
  y: number;
  label: string;
  children: ReactNode;
  scale?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-104 21L0 80 104 21 0 -38Z"
        fill="#100c09"
        opacity=".55"
        stroke="none"
      />
      <Slab r={52} h={19} color="#e1d1c4" />
      <text
        transform="matrix(1 .56 0 1 -52 43)"
        textAnchor="middle"
        stroke="none"
        fontWeight="600"
        fontSize={label.length > 12 ? 11 : 14}
      >
        {label}
      </text>
      {children}
    </g>
  );
}

export function Scheduler({ turn }: { turn: number }) {
  return (
    <Base x={640} y={139} label="Ordonnancement" scale={1.12}>
      <g transform="translate(-31 -10)">
        <path
          d="M-44 10L10 -20 38 -4 -16 27Z"
          fill="#cfb9a9"
          stroke="#a28a76"
        />
        {[1, 2].map((offset, i) => {
          const job = (turn + offset) % 3;
          return (
            <g key={job} transform={`translate(${-19 + i * 19} ${4 - i * 11})`}>
              <g className="job">
                <Slab r={9} h={8} color={colors[job]} />
                <text
                  transform="matrix(1 -.56 1 .56 0 3)"
                  fontSize="9"
                  textAnchor="middle"
                  stroke="none"
                  fontWeight="bold"
                >
                  P{job + 1}
                </text>
              </g>
            </g>
          );
        })}
      </g>
      <g transform="translate(33 9) scale(1 .58)">
        <circle r="28" cy="4" fill="#c1b1a5" />
        <circle r="28" fill="#f3e6da" />
        {seq(12).map((i) => (
          <path key={i} transform={`rotate(${30 * i})`} d="M0 -24v4" />
        ))}
        <path
          d="M0 0V-18A18 18 0 0 1 16 8Z"
          fill={colors[turn]}
          stroke="none"
        />
        <path className="hand" d="M0 3V-19" strokeWidth="3" />
        <circle r="3" />
      </g>
    </Base>
  );
}

export function Monitor({ value = "" }: { value?: string }) {
  return (
    <g transform="translate(0 -6) skewY(29)">
      <rect x="-23" y="-9" width="46" height="16" rx="3" fill="#d7ccc0" />
      <rect x="-5" y="-28" width="10" height="26" fill="#958d84" />
      <rect x="-37" y="-76" width="76" height="57" rx="3" fill="#9c978e" />
      <rect x="-40" y="-73" width="76" height="57" rx="3" fill="#e9e0d6" />
      <rect x="-35" y="-68" width="66" height="46" fill="#60777d" />
      {value === "photo.jpg" ? (
        <g className="result">
          <circle cx="18" cy="-57" r="6" fill="#f8d286" stroke="none" />
          <path
            d="M-35 -22l19 -30 17 20 10 -12 20 22Z"
            fill="#acd1ba"
            stroke="none"
          />
        </g>
      ) : (
        <text
          className="result"
          stroke="none"
          x="-29"
          y="-39"
          fill="white"
          fontSize="20"
        >
          {value}
        </text>
      )}
    </g>
  );
}

export function Apps({ app }: { app: number }) {
  return (
    <g transform="translate(30 507)">
      <path d="M-119 -28l46 -26 192 107 -46 26Z" fill="#e2d3c7" />
      <path d="M-119 -28L73 79v19L-119 -9Z" fill="#c9b8ac" />
      <path d="M73 79l46 -26v19L73 98Z" fill="#b39f90" />
      <text
        transform="matrix(1 .56 0 1 -93 1)"
        fontSize="15"
        stroke="none"
        fontWeight="600"
      >
        Espace utilisateur
      </text>
      {["Navigateur", "Musique", "Éditeur"].map((label, i) => (
        <g
          key={label}
          transform={`translate(${i * 62 - 63} ${i * 35 - 33}) skewY(29)`}
        >
          <g className={i === app ? "chosen" : ""}>
            <rect
              x="-29"
              y="-63"
              width="58"
              height="63"
              rx="2"
              fill="#fff8ed"
              stroke={i === app ? "#f59d63" : "#665a50"}
              strokeWidth={i === app ? 3 : 1}
            />
            <path
              d="M-29 -63h58v10h-58Z"
              fill={["#7597b4", "#db875e", "#9691bb"][i]}
            />
            {[0, 1, 2].map((j) => (
              <circle
                key={j}
                cx={-24 + j * 5}
                cy="-58"
                r="1.4"
                fill="white"
                stroke="none"
              />
            ))}
            {i === 0 ? (
              <g fill="none" stroke="#597fa0" strokeWidth="1.8">
                <circle cy="-33" r="12" />
                <ellipse cy="-33" rx="5" ry="12" />
                <path d="M-12 -33h24" />
              </g>
            ) : i === 1 ? (
              <path
                d="M-7 -26v-16l15 3v15m-15 -3a4 3 0 1 1-1 0m16 2a4 3 0 1 1-1 0"
                fill="#cf7147"
                stroke="#cf7147"
                strokeWidth="3"
              />
            ) : (
              <path
                d="M-14 -42h28m-28 6h23m-23 6h27m-27 6h17"
                stroke="#8983ac"
                strokeWidth="3"
              />
            )}
            <text
              textAnchor="middle"
              y="-6"
              stroke="none"
              fontSize="10"
              fontWeight="600"
            >
              {label}
            </text>
          </g>
        </g>
      ))}
    </g>
  );
}

export function Frames({ target }: { target: number }) {
  const point = (i: number) => [
    ((i % 4) - Math.floor(i / 4)) * 23,
    ((i % 4) + Math.floor(i / 4) - 3) * 12.88 - 18,
  ];
  const [x, y] = point(target);
  const [sx, sy] = point(target === 12 ? 6 : 12);
  return (
    <g>
      {owners.map((owner, i) => {
        const [cx, cy] = point(i);
        return (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <g className="tile">
              <Slab
                r={11}
                h={owner ? 6 : 2}
                color={
                  i === target
                    ? owner === 2
                      ? "#95ceb0"
                      : "#ee846d"
                    : (colors[owner - 1] ?? "#eee5db")
                }
              />
              <text
                transform="matrix(1 .56 -1 .56 0 2.6)"
                fontSize="8"
                fontWeight="bold"
                stroke="none"
                textAnchor="middle"
              >
                {owner ? "P" + owner : "–"}
              </text>
            </g>
          </g>
        );
      })}
      <g pointerEvents="none">
        <path
          className="attempt"
          d={`M${sx} ${sy} Q${(x + sx) / 2} ${Math.min(-60, y - 46)} ${x} ${y}`}
          pathLength="1"
          fill="none"
          strokeDasharray=".05 .035"
          stroke={owners[target] === 2 ? "#307559" : "#b3402b"}
          strokeWidth="2"
        />
        <g transform={`translate(${x} ${y - 12})`}>
          <g className="result">
            <circle r="7" fill={owners[target] === 2 ? "#286348" : "#a73321"} />
            <text
              y="4"
              fontSize="11"
              fontWeight="bold"
              textAnchor="middle"
              fill="white"
              stroke="none"
            >
              {owners[target] === 2 ? "✓" : "×"}
            </text>
          </g>
        </g>
      </g>
    </g>
  );
}
