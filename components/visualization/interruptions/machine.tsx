import { memo } from "react";
import { Device } from "../system/parts";
import { Slab } from "../hardware";
import type { inspect } from "./sequence";

type Frame = ReturnType<typeof inspect>;
const keys = ["AZERTYUIOP", "QSDFGHJKLM", "WXCVBN,;:!", "   "];
const plane = "matrix(1 .52 -1 .52 0 0)";

export const Keyboard = memo(function Keyboard() {
  return (
    <g transform="translate(123 279)">
      <path
        d="M-108 60L132 185L243 128V114L-108 45Z"
        fill="#100c09"
        opacity=".6"
      />
      {[14, 7, 0].map((h) => (
        <g key={h} transform={`translate(0 ${h})`}>
          <rect
            transform={plane}
            x="-7"
            y="-8"
            width="245"
            height="105"
            rx="7"
            fill={h ? "#b09a87" : "#e3cdb9"}
          />
        </g>
      ))}
      {keys.map((row, i) =>
        [...row].map((letter, j) => {
          const x = i === 3 ? [0, 46, 184][j] : 23 * j,
            y = 23 * i;
          const width = i === 3 ? (j === 1 ? 135 : 43) : 20;
          const a = !i && !j;
          return (
            <g
              key={i * 10 + j}
              transform={`translate(${x - y} ${0.52 * (x + y)})`}
            >
              <g data-key={a ? "A" : undefined}>
                {[-2, -8].map((d) => (
                  <g key={d} transform={`translate(0 ${d})`}>
                    <rect
                      transform={plane}
                      width={width}
                      height="20"
                      rx="3"
                      fill={
                        a
                          ? d === -8
                            ? "#ff9c60"
                            : "#ae522f"
                          : d === -8
                            ? "#fff5e5"
                            : "#ac9989"
                      }
                    />
                  </g>
                ))}
                <text
                  transform="matrix(1 .52 -1 .52 0 2)"
                  textAnchor="middle"
                  y="5"
                  stroke="none"
                  fontWeight="700"
                  fontSize="14"
                >
                  {letter}
                </text>
              </g>
            </g>
          );
        }),
      )}
      <g data-arrow="" fill="#ffad73" stroke="#4c3426" strokeWidth="2">
        <path d="M-8 -72h16v26h13L0 -24 -21 -46h13Z" />
      </g>
    </g>
  );
});

export function Controller({ pending }: { pending: boolean }) {
  return (
    <g transform="translate(105 151)">
      <Slab r={44} h={17} color="#cdb49b" />
      <g transform="translate(0 -9)">
        <Slab r={36} color="#81ad9d" h={9} />
      </g>
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M${10 + i * 8} ${22 - 4.48 * i}l8 -4.5`}
              stroke="#f8da97"
              strokeWidth="4"
            />
          ))}
        </g>
      ))}
      <g transform="translate(0 -23)">
        <Slab r={23} color={pending ? "#ffab70" : "#47433f"} h={13} />
      </g>
      <text
        transform="matrix(1 -.56 1 .56 0 -18)"
        fill={pending ? "#402d24" : "#eee1cd"}
        fontSize="25"
        stroke="none"
        fontWeight="700"
        textAnchor="middle"
      >
        {pending ? "A" : "···"}
      </text>
      <text
        stroke="none"
        fill="#ecd8c9"
        y="-66"
        textAnchor="middle"
        fontWeight="550"
        fontSize="21"
      >
        Contrôleur
      </text>
    </g>
  );
}

export function Processor({ frame }: { frame: Frame }) {
  return (
    <g transform="translate(353 206)">
      <path d="M-116 20L0 86 116 20 0 -46Z" opacity=".55" />
      <Slab r={57} h={19} color={frame.paused ? "#96c9b6" : "#f7b27e"} />
      <g transform="scale(1.36)">
        <Device kind="cpu" />
      </g>
      {[0, 1, 2].map((i) => (
        <circle
          data-led=""
          key={i}
          cx={47 + i * 13}
          cy={46 - i * 7.28}
          r="4"
          fill="#fff3c3"
        />
      ))}
      <text
        transform="matrix(1 .56 0 1 -58 44)"
        textAnchor="middle"
        stroke="none"
        fontWeight="650"
        fontSize="15"
      >
        Processeur
      </text>
    </g>
  );
}

export function Counter({ frame }: { frame: Frame }) {
  return (
    <g transform="translate(353 61)">
      <rect x="-122" y="-29" width="244" height="68" rx="14" fill="#a48e79" />
      <rect x="-122" y="-34" width="244" height="68" rx="14" fill="#e7d4c1" />
      {[1, 2, 3, 4, 5].map((n) => (
        <g key={n} transform={`translate(${(n - 3) * 46} 0)`}>
          <rect
            x="-21"
            y="-25"
            width="42"
            height="50"
            rx="7"
            fill={
              n === frame.count
                ? "#ffae73"
                : n < frame.count
                  ? "#50463e"
                  : "#312d2a"
            }
          />
          <path d="M-20 0H20" stroke="#1d1612" opacity=".5" />
          <text
            y="11"
            textAnchor="middle"
            fontWeight="700"
            fontSize="31"
            stroke="none"
            fill={
              n === frame.count
                ? "#3d2a21"
                : n < frame.count
                  ? "#fae6cd"
                  : "#97887c"
            }
          >
            {n}
          </text>
        </g>
      ))}
      <g data-bookmark="">
        <path d="M-14 -48H14V-12L0 -22 -14 -12Z" fill="#bd4c38" />
        <path d="M-4 -39v10M4 -39v10" stroke="#fff5e5" strokeWidth="4" />
      </g>
    </g>
  );
}

export function Editor({ text }: { text: string }) {
  const done = text === "Panda";
  return (
    <g transform="translate(588 277)">
      <g transform="translate(0 30)">
        <Slab r={50} color="#d6b89f" h={11} />
      </g>
      <g transform="skewY(-20)">
        <path d="M-26 -55H17V18L39 26V34H-44V24L-26 14Z" fill="#a38b78" />
        <path d="M-19 -55H19V18L40 26H-39L-19 15Z" fill="#efdfca" />
        <rect
          x="-104"
          y="-178"
          width="206"
          height="152"
          rx="12"
          fill="#a28f7e"
        />
        <rect
          x="-96"
          y="-172"
          width="206"
          height="152"
          rx="12"
          fill="#f0ddc6"
        />
        <rect x="-85" y="-161" width="184" height="124" rx="6" fill="#fff7e9" />
        <path d="M-85 -143v-12q0 -6 6 -6H93q6 0 6 6v12Z" fill="#83b5a4" />
        {[-73, -63, -53].map((x) => (
          <circle key={x} cx={x} cy="-152" r="3" fill="#f9e5c9" stroke="none" />
        ))}
        <g transform="translate(7 -111)" fill="#37332f" strokeWidth="2">
          <circle cx="-22" cy="-13" r="10" />
          <circle cx="22" cy="-13" r="10" />
          <ellipse rx="29" ry="22" fill="#fffdf5" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              <ellipse
                cx="12"
                cy="-2"
                rx="7"
                ry="9"
                transform="rotate(-30 12 -2)"
              />
              <circle cx="10" cy="-4" r="2.6" fill="white" stroke="none" />
            </g>
          ))}
          <path d="M-4 4Q0 1 4 4L0 7Z" />
          {done && <path d="M-6 10Q0 16 6 10" fill="none" />}
        </g>
        <text
          x="-56"
          y="-51"
          fontSize="36"
          fontWeight="650"
          stroke="none"
          fontFamily="monospace"
        >
          Pand<tspan fill="#b14c27">{done ? "a" : ""}</tspan>
        </text>
        <path
          data-caret=""
          d={done ? "M56 -79v32" : "M34 -79v32"}
          stroke="#38816b"
          strokeWidth="3"
        />
        <circle cx="94" cy="-28" r="3" fill="#70b190" />
      </g>
    </g>
  );
}
