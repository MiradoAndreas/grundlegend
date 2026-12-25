import { Slab } from "../hardware";
import { inspect, services, progress } from "./sequence";
function Screen({ time: t }: { time: number }) {
  const { stage, blocks, dots, ready, desktop } = inspect(t);
  if (t < 2.5) return null;
  if (ready)
    return (
      <g stroke="none">
        <rect width="274" height="164" fill="#f1ac82" />
        <circle cx="214" cy="60" r="33" fill="#ffe2a5" />
        <path
          fill="#b37263"
          d="M0 88L51 46 102 91 153 63 229 100 274 70V164H0Z"
        />
        <path fill="#487475" d="M0 61Q84 84 132 125L274 84V164H0Z" />
        <path fill="#244e54" d="M0 150Q130 125 274 101V164H0Z" />
        {desktop ? (
          <g>
            <rect width="274" height="22" fill="#263c42" />
            <text x="11" y="16" fontSize="15" fill="white">
              Bureau de Léa
            </text>
            {[0, 1].map((i) => (
              <g key={i} transform={`translate(17 ${36 + 48 * i})`}>
                <path
                  fill="#ffdb86"
                  stroke="#9b663d"
                  d="M0 0h14l5 5h17v23H0Z"
                />
                <rect y="9" width="36" height="19" rx="3" fill="#fff1b8" />
              </g>
            ))}
            <rect
              x="81"
              y="130"
              width="112"
              height="30"
              rx="9"
              fill="#183539"
            />
            {["#fda467", "#73c7b9", "#fbda8b", "#f6e9dd"].map((c, i) => (
              <rect
                key={c}
                x={90 + i * 25}
                y="136"
                width="18"
                height="18"
                rx="5"
                fill={c}
              />
            ))}
          </g>
        ) : (
          <g>
            <rect width="274" height="164" fill="#1e292d" opacity=".62" />
            <circle cx="137" cy="44" r="26" fill="#fed4a4" />
            <circle cx="137" cy="38" r="9" fill="#734d44" />
            <path d="M120 60a17 12 0 0 1 34 0Z" fill="#734d44" />
            <text x="137" y="97" fontSize="24" textAnchor="middle" fill="white">
              Léa
            </text>
            <rect
              x="54"
              y="110"
              width="166"
              height="31"
              rx="15"
              fill="#f7eddd"
            />
            {Array.from({ length: dots }, (_, i) => (
              <circle key={i} cx={77 + i * 17} cy="126" r="4" />
            ))}
            <path
              d="M194 125h14m-6 -6 6 6 -6 6"
              fill="none"
              stroke="#3c6459"
              strokeWidth="3"
            />
          </g>
        )}
      </g>
    );
  return (
    <g fill="#fff0dc" stroke="none">
      <text x="18" y="37" fontWeight="700" fontSize="24">
        {t >= 12 ? "Linux · services" : stage}
      </text>
      {t >= 12 ? (
        services.map(({ name, start, end }, i) => (
          <g key={name} transform={`translate(18 ${72 + i * 34})`}>
            <text fontSize="18">{name}</text>
            <rect
              x="111"
              y="-13"
              width="125"
              height="13"
              rx="5"
              fill="#49585a"
            />
            <rect
              x="111"
              y="-13"
              width={125 * progress(t, start, end)}
              height="13"
              rx="5"
              fill="#8be3bf"
            />
          </g>
        ))
      ) : (
        <>
          <text x="18" y="85" fontSize="20">
            {t < 4
              ? "Initialisation"
              : t < 5
                ? "Mémoire vive"
                : t < 6
                  ? "Disque SSD"
                  : t < 9
                    ? "Chargement de Linux"
                    : t < 10
                      ? "Outils de démarrage"
                      : "Pilotes du matériel"}
          </text>
          {[0, 1, 2, 3].map((i) => (
            <rect
              key={i}
              x={18 + i * 61}
              y="113"
              width="54"
              height="17"
              rx="4"
              fill={
                (t < 6
                  ? ((t - 2.5) * 4) / 3.5
                  : t < 10
                    ? blocks
                    : (t - 10) * 2) > i
                  ? "#ffbf87"
                  : "#475c5b"
              }
            />
          ))}
        </>
      )}
    </g>
  );
}
export function Monitor({ time }: { time: number }) {
  return (
    <g>
      <g transform="translate(530 333) scale(1 .67)">
        <Slab r={57} color="#e5c7ac" />
      </g>
      <g transform="matrix(1 -.2 0 1 380 119)">
        <path d="M126 186h48v57l24 9v10h-98v-10l26 -9Z" fill="#c2a68e" />
        <rect x="7" y="-5" width="300" height="204" rx="11" fill="#a58c7b" />
        <rect width="300" height="204" rx="11" fill="#edd8c2" />
        <g transform="translate(13 12)">
          <rect width="274" height="164" fill="#202e32" />
          <Screen time={time} />
        </g>
        <circle
          cx="280"
          cy="190"
          r="4"
          fill={time >= 2.5 ? "#87efbd" : "#756656"}
        />
      </g>
      <g transform="matrix(1 -.22 .85 .52 345 411)">
        <rect width="224" height="83" rx="8" fill="#b29d8d" y="10" />
        <rect width="224" height="83" rx="8" fill="#efdecd" />
        {Array.from({ length: 44 }, (_, i) => (
          <rect
            key={i}
            x={9 + (i % 11) * 19}
            y={7 + Math.floor(i / 11) * 18}
            width="16"
            height="16"
            rx="2"
            fill={
              time >= 16 &&
              time < 18 &&
              i === [14, 26, 18, 6, 32, 15][Math.floor((time - 16) * 3)]
                ? "#fb9156"
                : "#fff4df"
            }
          />
        ))}
      </g>
    </g>
  );
}
