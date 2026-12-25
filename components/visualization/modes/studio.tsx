import { Slab } from "../hardware";
import { events, inspect, paths } from "./sequence";
const peach = "#ffad76",
  mint = "#8cd7bc",
  red = "#dd644c",
  cream = "#fff0d6";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
type Frame = ReturnType<typeof inspect>;
function Flower({
  petals = 6,
  outline = false,
}: {
  petals?: number;
  outline?: boolean;
}) {
  return (
    <g>
      {range(6).map((i) => (
        <ellipse
          key={i}
          transform={`rotate(${60 * i})`}
          cy="-26"
          rx="15"
          ry="23"
          fill={
            outline || i >= petals ? "#fffaed" : i % 2 ? "#fc9566" : "#ed7056"
          }
          stroke={i >= petals ? "#c9bca8" : "#683e32"}
          strokeDasharray={i >= petals ? "3 3" : undefined}
        />
      ))}
      <circle r="15" fill={outline ? "#fffaed" : "#ffce60"} />
    </g>
  );
}
function Brush() {
  return (
    <g transform="rotate(54) scale(.85)">
      <rect x="-5" y="-86" width="10" height="58" rx="5" fill="#478b82" />
      <path d="M-6 -36H6L8 -19H-8Z" fill="#ffc777" />
      <path d="M-8 -19Q-12 -7 0 0Q13 -8 8 -19Z" fill={red} />
    </g>
  );
}
function Easel({ f }: { f: Frame }) {
  return (
    <g transform="translate(38 36) skewY(9)">
      <path
        d="M44 140L15 231H30L60 140H133L171 231H186L151 140Z"
        fill="#b4774a"
      />
      <rect x="6" y="-5" width="198" height="179" rx="9" fill="#ab866b" />
      <rect width="198" height="179" rx="8" fill="#f4dac0" />
      <rect x="9" y="36" width="180" height="132" rx="4" fill="#fff9e9" />
      <text
        x="99"
        y="25"
        fontSize="20"
        fontWeight="650"
        textAnchor="middle"
        stroke="none"
      >
        {f.stopped ? "Atelier fermé" : "Dessin · PID 42"}
      </text>
      {f.stopped ? (
        <path
          d="M78 82l42 42m0 -42 -42 42"
          stroke={red}
          strokeWidth="10"
          strokeLinecap="round"
        />
      ) : (
        <>
          <g transform="translate(96 103)">
            <Flower petals={f.petals} />
          </g>

          {[red, peach, "#facc67", mint].map((c, i) => (
            <circle key={i} cx="25" cy={60 + i * 26} r="9" fill={c} />
          ))}
        </>
      )}
      <g data-brush="" opacity={f.petals < 6 ? 1 : 0}>
        <Brush />
      </g>
      <path d="M-8 179L3 170H208V183L198 191H-8Z" fill="#d89b68" />
      <path d="M-8 179H198L208 170" fill="none" />
      {f.action && (
        <g transform="translate(99 180)">
          <rect
            x="-73"
            width="146"
            y="-14"
            height="30"
            rx="7"
            fill={f.saved ? mint : cream}
          />
          <text
            textAnchor="middle"
            fontSize="19"
            y="8"
            fontWeight="650"
            stroke="none"
          >
            {f.action}
          </text>
        </g>
      )}
    </g>
  );
}
function Switch({ f }: { f: Frame }) {
  return (
    <g transform="translate(296 49)">
      <path d="M0 0L15 -9H189V144L174 154H0Z" fill="#998775" />
      <rect width="174" height="154" rx="13" fill="#e3c9ae" />
      <text
        x="87"
        y="29"
        fontWeight="700"
        fontSize="21"
        textAnchor="middle"
        stroke="none"
      >
        Processeur
      </text>
      {[
        ["Utilisateur", peach],
        ["Noyau", mint],
      ].map(([name, color], i) => (
        <g key={name} transform={`translate(10 ${40 + 54 * i})`}>
          <rect
            width="154"
            height="47"
            rx="9"
            fill={f.mode === name ? color : "#504943"}
          />
          <text
            x="90"
            y="31"
            fontSize="20"
            fill={f.mode === name ? "#332923" : cream}
            stroke="none"
            fontWeight="650"
            textAnchor="middle"
          >
            {name}
          </text>
        </g>
      ))}
      <rect x="17" y="45" width="21" height="90" rx="10" fill="#2d2826" />
      <g data-switch="" opacity={f.stopped ? 0 : 1}>
        <circle cx="27" cy="63" r="13" fill="#ae9781" />
        <circle cx="27" cy="60" r="13" fill={cream} />
      </g>
    </g>
  );
}
function Clock({ seconds }: { seconds: number }) {
  return (
    <g transform="translate(606 134)">
      <g transform="translate(0 61) scale(1 .55)">
        <Slab r={45} color="#d3b498" />
      </g>
      <g transform="skewY(-9)">
        <rect x="-13" y="-94" width="31" height="30" rx="6" fill="#e4c1a1" />
        <circle cx="8" cy="-5" r="74" fill="#97766a" />
        <circle r="74" fill="#87bcac" />
        <circle r="64" fill="#fff0d8" />
        {range(12).map((i) => (
          <path
            key={i}
            transform={`rotate(${30 * i})`}
            d="M0 -58v8"
            strokeWidth="3"
          />
        ))}
        <g data-hand="">
          <path
            d="M0 9V-45"
            stroke={red}
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
        <circle r="6" />
        <text
          y="36"
          fontSize="22"
          stroke="none"
          fontWeight="650"
          textAnchor="middle"
        >
          {seconds} s
        </text>
      </g>
    </g>
  );
}
function Page({ locked, f }: { locked: boolean; f: Frame }) {
  return (
    <g transform={locked ? "translate(508 338)" : "translate(186 338)"}>
      <Slab r={68} h={21} color={locked ? "#c4b6d4" : "#9bd6bd"} />
      <g transform="matrix(1 .53 -1 .53 0 -9)">
        {[-5, 0, 5].map((i) => (
          <rect
            key={i}
            x={-45 + i}
            y={-55 + i}
            width="90"
            height="110"
            rx="3"
            fill={i === 5 ? cream : "#d5baa0"}
          />
        ))}
        {(locked || f.saved) && (
          <g transform="translate(5 5) scale(.76)">
            <Flower outline={locked} />
          </g>
        )}
      </g>
      {locked && (
        <g transform="translate(-66 -32)">
          <path
            d="M-14 0V-17a14 14 0 0 1 28 0V0"
            strokeWidth="8"
            fill="none"
            stroke={f.blocked ? red : "#edca82"}
          />
          <rect
            x="-23"
            y="-7"
            width="46"
            height="38"
            rx="7"
            fill={f.blocked ? red : "#ffce79"}
          />
          {f.blocked ? (
            <path d="M-9 3L9 21M9 3L-9 21" stroke="white" strokeWidth="5" />
          ) : (
            <path d="M0 6V18" strokeWidth="7" strokeLinecap="round" />
          )}
        </g>
      )}
      <text
        y="111"
        fill={cream}
        stroke="none"
        textAnchor="middle"
        fontWeight="600"
        fontSize="22"
      >
        {locked
          ? "Modèle · lecture seule"
          : f.saved
            ? "Fichier enregistré"
            : "Fichier vide"}
      </text>
    </g>
  );
}
export function Studio({ time, step }: { time: number; step: number }) {
  const f = inspect(time);
  const wide = step === 1 || step >= 6;
  const file = wide || step === 4,
    model = wide || step === 5;
  const visible = { call: step !== 2, write: file, fault: model, trap: model };
  return (
    <>
      {Object.entries(paths).map(([key, d]) => {
        const wire = key as keyof typeof paths;
        const live = events.some(
          (e) => e.wire === wire && time >= e.start && time < e.end,
        );
        return (
          <g key={key} fill="none" opacity={visible[wire] ? 1 : 0}>
            <path d={d} strokeWidth="10" stroke="#4f433b" />
            <path
              data-wire={wire}
              d={d}
              stroke={live ? (time >= 10 ? red : mint) : "#af9986"}
              strokeWidth="4"
            />
          </g>
        );
      })}
      <Easel f={f} />
      <Switch f={f} />
      <g opacity={wide ? 1 : 0}>
        <Clock seconds={f.seconds} />
      </g>
      <g opacity={file ? 1 : 0}>
        <Page locked={false} f={f} />
      </g>
      <g opacity={model ? 1 : 0}>
        <Page locked f={f} />
      </g>
      {events.map((e) => (
        <g key={e.start} data-event="" opacity="0">
          {e.kind === "paint" ? (
            <Brush />
          ) : e.kind === "flower" ? (
            <g transform="scale(.5)">
              <Flower />
            </g>
          ) : (
            <g>
              <rect
                x="-20"
                y="-20"
                width="40"
                height="40"
                rx="10"
                fill={e.kind === "error" ? red : mint}
              />
              {e.kind === "save" ? (
                <path
                  d="M-12 -12H7L12 -7V12H-12ZM-6 12V2H6V12M-5 -12V-5H5V-12"
                  fill={cream}
                  strokeWidth="2"
                />
              ) : (
                <path
                  d={
                    e.kind === "ok"
                      ? "M-11 0L-3 8 11 -8"
                      : "M-8 -8L8 8M8 -8L-8 8"
                  }
                  strokeWidth="5"
                  strokeLinecap="round"
                  fill="none"
                />
              )}
            </g>
          )}
        </g>
      ))}
    </>
  );
}
