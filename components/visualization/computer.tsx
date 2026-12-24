import type { Entity } from "./engine";

export function Plate({ y = 0, color = "#f7e4d0", side = "#cfae96" }) {
  return (
    <g transform={`translate(0 ${y})`} stroke="#4d392e" strokeLinejoin="round">
      <path d="M-76 0V12L0 56 76 12V0" fill={side} />
      <path d="M0 44V56L76 12V0" fill="#0002" />
      <path d="M-76 0L0 -44 76 0 0 44Z" fill={color} />
    </g>
  );
}
const pins = Array.from({ length: 8 }, (_, i) => i);
export const computer = {
  app: {
    point: [-154, -154],
    label: "Application",
    art: (
      <>
        <Plate />
        <g
          transform="translate(-46 -65) skewY(15)"
          stroke="#43352f"
          strokeWidth="2"
        >
          <rect width="92" height="61" rx="5" fill="#ad8977" />
          <rect x="3" y="-3" width="92" height="61" rx="5" fill="#fff2dd" />
          <path d="M4 10H94" />
          <g data-photo="">
            <path d="M10 50V16H87V50" fill="#9ccfe4" stroke="none" />
            <circle cx="69" cy="26" r="7" fill="#ffdc89" stroke="none" />
            <path
              d="M10 50L36 23 57 44 69 35 87 50"
              fill="#52897b"
              stroke="none"
            />
          </g>
        </g>
      </>
    ),
  },
  cpu: {
    point: [-110, 110],
    label: "Processeur",
    art: (
      <>
        <Plate />
        <g transform="translate(0 -14) scale(.76)">
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              {pins.map((i) => (
                <path
                  key={i}
                  d={`M${i * 9 + 4} ${52 - i * 5.2}l6 4v9`}
                  fill="none"
                  stroke="#cc9851"
                  strokeWidth="5"
                />
              ))}
            </g>
          ))}
          <Plate color="#6f9683" side="#45695c" />
          <g transform="translate(0 -15) scale(.7)">
            <Plate color="#eeeae1" side="#9c9489" />
            <text
              textAnchor="middle"
              y="9"
              fontSize="30"
              fontWeight="bold"
              fill="#4a4340"
              transform="skewY(-25)"
            >
              CPU
            </text>
          </g>
        </g>
      </>
    ),
  },
  os: {
    point: [0, 0],
    label: "Système d’exploitation",
    art: (
      <g transform="scale(.94)">
        <Plate />
        <Plate y={-14} color="#ffbc85" side="#eb7339" />
        <g data-kernel="">
          <Plate y={-28} color="#fff0d9" />
          <text
            transform="translate(0 -20) skewY(-25)"
            textAnchor="middle"
            fontSize="32"
            fontWeight="800"
            fill="#624335"
          >
            OS
          </text>
        </g>
      </g>
    ),
  },
  ram: {
    point: [110, -110],
    label: "Mémoire vive",
    art: (
      <>
        <Plate />
        {[0, 1].map((n) => (
          <g
            key={n}
            transform={`translate(${-56 + n * 20} ${-9 + n * 13}) skewY(-30)`}
            stroke="#354d42"
          >
            <rect width="94" height="38" rx="3" fill="#628e77" />
            <path d="M1 35H93" stroke="#ffc880" strokeWidth="5" />
            {pins.slice(0, 5).map((i) => (
              <rect
                key={i}
                data-cell=""
                x={5 + i * 17}
                y="5"
                width="14"
                height="23"
                fill="#303e3b"
                stroke="#a1b5a1"
              />
            ))}
          </g>
        ))}
      </>
    ),
  },
  disk: {
    point: [149, 149],
    label: "Stockage",
    art: (
      <>
        <Plate />
        {[0, -14, -28].map((y) => (
          <g
            data-platter=""
            key={y}
            transform={`translate(0 ${y})`}
            stroke="#53483f"
          >
            <path d="M-38 -13V1A38 18 0 0 0 38 1V-13" fill="#b2ada6" />
            <ellipse cy="-13" rx="38" ry="18" fill="#e8dfd2" />
            <circle cx="18" cy="9" r="2.5" fill="#d7ffab" />
          </g>
        ))}
      </>
    ),
  },
} satisfies Record<string, Entity>;
export type Device = keyof typeof computer;
export const connections: [Device, Device, number?][] = [
  ["app", "os"],
  ["os", "cpu"],
  ["os", "ram"],
  ["os", "disk"],
  ["disk", "ram"],
  ["cpu", "ram", -198],
];
