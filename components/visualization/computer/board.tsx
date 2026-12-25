import { memo } from "react";
import { Slab } from "../hardware";
import { Device, Monitor } from "../system/parts";

const plane = "matrix(1 .56 -1 .56 400 42)";
const row = [55, 145, 235, 325];
const range = (length: number) => Array.from({ length }, (_, i) => i);
const colors = ["#e9dcd1", "#eccfb8", "#e7b997", "#eea579", "#ec9262"];
export const levels = [
  ["Disque dur", "≈ 10 ms"],
  ["SSD", "≈ 100 µs"],
  ["RAM", "≈ 100 ns"],
  ["Cache", "≈ 1–10 ns"],
  ["Registres", "< 1 ns"],
];
export const stackX = 842,
  stackY = 73;
export function MemoryStack({ active }: { active: number }) {
  return (
    <g transform={`translate(${stackX} ${stackY})`}>
      {levels.map(([label, speed], i) => {
        const radius = 106 - i * 18;
        return (
          <g
            key={label}
            transform={`translate(0 ${-i * 23})`}
            className="level"
          >
            <Slab
              r={radius}
              h={23}
              color={i === active ? "#ffb27e" : colors[i]}
            />
            <path
              d={`M${-2 * radius} 0 L0 ${-1.12 * radius} ${radius * 2} 0 0 ${1.12 * radius}Z`}
              fill="none"
              strokeWidth={active === i ? 2.7 : 0.65}
              stroke={active === i ? "#fb8754" : "#493831"}
            />
            <text
              transform={`matrix(1 .56 0 1 ${-radius} ${radius * 0.56 + 16})`}
              textAnchor="middle"
              fontWeight="600"
              fontSize={i === 4 ? 12 : 14}
              stroke="none"
            >
              {label}
            </text>
            <text
              transform={`matrix(1 -.56 0 1 ${radius} ${radius * 0.56 + 16})`}
              textAnchor="middle"
              fontSize={i === 4 ? 11 : 13}
              stroke="none"
            >
              {speed}
            </text>
          </g>
        );
      })}
    </g>
  );
}

const Chip = memo(function Chip({
  open,
  active,
  parallel,
}: {
  parallel: number;
  open: number;
  active: number;
}) {
  return (
    <g transform="translate(414 148)">
      <Slab r={49} h={13} color="#655f5a" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {range(9).map((i) => (
            <g
              key={i}
              transform={`translate(${8 + i * 10} ${55 - (8 + i * 10) * 0.56})`}
            >
              <path d="M-3 4l6 -3v11l6 4-6 4-6-4Z" fill="#bcb8af" />
              <path d="M-3 16l6 -4 6 4-6 4Z" fill="#ece2d6" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(0 -4)">
        <Slab r={39} h={4} color="#999790" />
      </g>
      <g transform="matrix(1 .56 -1 .56 0 -6)">
        <rect x="-38" y="-38" width="76" height="76" fill="#5c706c" rx="3" />
        {range(4).map((i) => (
          <g key={i} transform={`translate(${i * 18 - 27} 0)`}>
            <rect x="-8" y="-33" width="16" height="25" fill="#a95e3f" rx="2" />
            <rect
              x="-8"
              y="-36"
              width="16"
              height="25"
              fill={active === i ? "#ffd681" : "#e79b75"}
              rx="2"
            />
            <text
              transform="translate(2 -23) rotate(-90)"
              textAnchor="middle"
              stroke="none"
              fontWeight="650"
              fontSize="5.5"
            >
              Cœur {i + 1}
            </text>
            {parallel > 0 && (
              <g>
                <rect
                  x="-6.5"
                  y="-34"
                  width="2.2"
                  height="21"
                  rx="1"
                  fill="#874d36"
                  stroke="none"
                />
                <rect
                  x="-6.5"
                  y="-34"
                  width="2.2"
                  height={21 * ((parallel * (0.65 + 0.14 * i)) % 1)}
                  rx="1"
                  fill="#fff4c7"
                  stroke="none"
                />
              </g>
            )}
            {["L1", "L2"].map((n, j) => (
              <g key={n}>
                <rect
                  x="-8"
                  y={-7 + j * 9}
                  width="16"
                  height="8"
                  fill="#ecddcb"
                  rx="1.3"
                />
                <text
                  y={-1 + j * 9}
                  textAnchor="middle"
                  stroke="none"
                  fontSize="5"
                >
                  {n}
                </text>
              </g>
            ))}
          </g>
        ))}
        <rect
          x="-35"
          y="13"
          width="70"
          height="22"
          fill={active === 4 ? "#a7d1c6" : "#f3e9dc"}
          rx="2"
        />
        <text
          y="26"
          fontSize="6.5"
          textAnchor="middle"
          stroke="none"
          fontWeight="600"
        >
          Cache L3 · partagé
        </text>
      </g>
      <g transform={`translate(0 ${-15 - open * 65})`} opacity={1 - open}>
        <Slab r={40} h={11} color="#d8d3cc" />
        <text
          transform="matrix(1 -.56 1 .56 0 9)"
          textAnchor="middle"
          fontSize="25"
          fontWeight="700"
          stroke="none"
        >
          CPU
        </text>
      </g>
    </g>
  );
});

function Controller({ i }: { i: number }) {
  return (
    <g
      className="controller"
      transform={`translate(${400 + row[i] - 220} ${42 + (row[i] + 220) * 0.56 - 6})`}
    >
      <Slab r={17} h={6} color="#524e49" />
      <text
        textAnchor="middle"
        transform="matrix(1 .56 -1 .56 0 1)"
        fontSize={i === 0 ? 6 : 8}
        fontWeight="700"
        fill="#f2e9dd"
        stroke="none"
      >
        {["DISQUE", "GPU", "USB", "NET"][i]}
      </text>
      {range(4).map((k) => (
        <path
          key={k}
          transform={`translate(${k * 7 + 3} ${17 - k * 3.92})`}
          d="M0 0l4 -2 5 3-4 2Z"
          fill="#b7b2aa"
        />
      ))}
    </g>
  );
}

const Circuit = memo(function Circuit({
  bus,
  controllers,
}: {
  bus: boolean;
  controllers: boolean;
}) {
  return (
    <>
      <path
        d="M130 193.2L515 408.8 785 257.6V266L515 417 130 201Z"
        fill="#667b64"
      />
      <path d="M130 193.2L515 408.8V417L130 201Z" fill="#809577" />
      <g transform={plane}>
        <rect width="385" height="270" fill="#a3b59b" rx="6" />
        {[
          [11, 11],
          [374, 11],
          [11, 259],
          [374, 259],
        ].map(([x, y]) => (
          <g key={x + "-" + y}>
            <circle cx={x} cy={y} r="6" fill="#e1d6af" stroke="#6d775f" />
            <circle cx={x} cy={y} r="3" fill="#56574a" />
          </g>
        ))}
        {range(6).map((i) => (
          <path
            key={i}
            transform={`translate(${i * 4} ${i * 4})`}
            d="M18 234V179l19-19M235 17h95l20 20v46M43 44V27h88"
            fill="none"
            stroke="#839d81"
            strokeWidth=".85"
          />
        ))}
        <text
          x="282"
          y="111"
          letterSpacing="2"
          fill="#f5efdf"
          fontSize="11"
          fontWeight="700"
          stroke="none"
        >
          CARTE MÈRE
        </text>
        <text
          x="267"
          y="86"
          fill="#fff9ef"
          fontSize="11"
          fontWeight="700"
          stroke="none"
        >
          RAM
        </text>
        {bus && (
          <g className="traces">
            {[-4, 0, 4].map((d) => (
              <g
                key={d}
                fill="none"
                stroke={d === 0 ? "#eca664" : "#c97841"}
                strokeWidth="1.8"
              >
                <path
                  d={`M20 ${157 + d}H363M${102 + d} 90V157M${254 + d} 85V157`}
                />
                {row.map((x) => (
                  <path key={x} d={`M${x + d} 157V268`} />
                ))}
              </g>
            ))}
            {[...row, 102, 254].map((x) => (
              <circle
                key={x}
                cx={x}
                cy="157"
                r="4"
                fill="#ecc498"
                stroke="#a56840"
              />
            ))}
            <text
              x="267"
              y="148"
              fontWeight="700"
              fontSize="10"
              fill="#fff4e0"
              stroke="none"
              letterSpacing="1"
            >
              BUS SYSTÈME
            </text>
          </g>
        )}
      </g>
      {[0, 1].map((i) => (
        <g
          key={i}
          transform={`translate(${542 + i * 25} ${221 + i * 14}) scale(1.15)`}
        >
          <Device kind="ram" />
        </g>
      ))}
      {row.map((x, i) => (
        <g key={x}>
          {controllers && <Controller i={i} />}
          <g transform={`translate(${130 + x} ${42 + (270 + x) * 0.56})`}>
            <path d="M-14 -8l10 -6 28 16-10 6v9l-28 -16Z" fill="#e4dbce" />
            <path d="M-14 -8l28 16v9L-14 1Z" fill="#b6afa7" />
            <path d="M-6 1l13 7" strokeWidth="4" />
            <path d="M0 6l-110 61" stroke="#302c29" strokeWidth="7" />
            <path d="M0 5l-110 61" stroke="#807974" strokeWidth="3.8" />
          </g>
        </g>
      ))}
    </>
  );
});

const Peripheral = memo(function Peripheral({
  i,
  screen,
}: {
  i: number;
  screen: string;
}) {
  const x = row[i] + 20,
    y = 42 + (row[i] + 380) * 0.56;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-74 0l66 -37 82 46-66 37-82 -46v16L8 62l66 -37V9"
        fill="#b6a99d"
      />
      <path d="M-74 0l66 -37 82 46-66 37Z" fill="#e6d8ca" />
      <path
        className="activity"
        d="M-74 0l66 -37 82 46-66 37Z"
        strokeWidth="3"
        fill="none"
        stroke="#f79664"
        opacity="0"
      />
      <path d="M-74 0L8 46v16l-82-46Z" fill="#d9c9bb" />
      <text
        transform="matrix(1 .56 0 1 -33 35)"
        textAnchor="middle"
        stroke="none"
        fontSize="12"
        fontWeight="600"
      >
        {["Stockage", "Écran", "Clavier", "Réseau"][i]}
      </text>
      {i === 0 ? (
        <g transform="translate(-6 0) scale(.8)">
          <Device kind="disk" />
        </g>
      ) : i === 1 ? (
        <g transform="translate(-8 6) scale(1.05)">
          <Monitor value={screen} />
        </g>
      ) : i === 2 ? (
        <g transform="translate(-6 10) scale(1.08 .95)">
          <Device kind="keyboard" />
        </g>
      ) : (
        <g transform="translate(-5 -6)">
          <Slab r={18} h={13} color="#464b4e" />
          <path d="M-15 -6v-30M13 -6v-34" strokeWidth="4" />
          {range(3).map((n) => (
            <circle
              key={n}
              cx={-26 + 6 * n}
              cy={12 + 3.36 * n}
              r="1.7"
              fill="#8fe8b0"
              stroke="none"
            />
          ))}
        </g>
      )}
    </g>
  );
});

export function Board({ step, time }: { step: number; time: number }) {
  const open =
    step === 6
      ? Math.max(0, Math.min(1, (time - 1) / 1.25, (12 - time) / 0.65))
      : 0;
  const screen =
    step === 1
      ? time > 8
        ? "photo.jpg"
        : time > 3.4
          ? "A"
          : ""
      : step === 7 && time > 5
        ? "A"
        : "";
  return (
    <>
      <Circuit bus={step >= 2} controllers={step >= 3} />
      <Chip
        open={open}
        active={
          step !== 6 || time < 2.25
            ? -1
            : time < 5.5
              ? Math.floor(((time - 2.25) * 4) / 3.25)
              : time < 8.7
                ? 4
                : -1
        }
        parallel={step === 6 && time > 8.7 ? time - 8.7 : 0}
      />
      {row.map((x, i) => (
        <Peripheral key={x} i={i} screen={screen} />
      ))}
    </>
  );
}
