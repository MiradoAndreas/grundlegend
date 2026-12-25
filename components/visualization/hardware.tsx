import type { SceneNode } from "@/lib/db/schema";

const cream = "#f3e8dc",
  peach = "#ec9766",
  gold = "#f6ce83",
  ink = "#403832",
  sage = "#8bbbb0";
const paint = [peach, gold, cream, sage];
const indices = (n: number) => Array.from({ length: n }, (_, i) => i);
const plane = "matrix(1 .56 -1 .56 0 0)";

export function Slab({
  r = 46,
  h = 13,
  color = cream,
}: {
  r?: number;
  h?: number;
  color?: string;
}) {
  return (
    <g strokeLinejoin="round">
      <path
        fill={color}
        d={`M${-2 * r} 0 L0 ${1.12 * r} ${2 * r} 0 v${h} L0 ${1.12 * r + h} ${-2 * r} ${h}Z`}
      />
      <path
        fill="#402311"
        opacity=".22"
        stroke="none"
        d={`M0 ${1.12 * r} L${2 * r} 0 v${h} L0 ${1.12 * r + h}Z`}
      />
      <path
        fill={color}
        d={`M${-2 * r} 0 L0 ${-1.12 * r} ${2 * r} 0 0 ${1.12 * r}Z`}
      />
    </g>
  );
}

function Chip({ multi }: { multi: boolean }) {
  return (
    <g transform="translate(0 -19)">
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          {indices(10).map((i) => (
            <path
              key={i}
              fill="#c3bcb4"
              transform={`translate(${6 * i} ${32 - 3.36 * i})`}
              d="M1 0v10l5 3v3l-4 2-6-4V0Z"
            />
          ))}
        </g>
      ))}
      <Slab r={31} color="#736b65" h={10} />
      <g transform="translate(0 -5)">
        <Slab r={25} h={5} color="#d7d1ca" />
        <g transform={plane}>
          {multi ? (
            indices(4).map((i) => (
              <rect
                className="bit"
                key={i}
                x={-21 + (i % 2) * 22}
                y={-21 + Math.floor(i / 2) * 22}
                width="20"
                height="20"
                rx="2"
                fill={paint[i]}
              />
            ))
          ) : (
            <text
              textAnchor="middle"
              y="5"
              fontSize="16"
              fontWeight="800"
              stroke="none"
            >
              CPU
            </text>
          )}
        </g>
      </g>
    </g>
  );
}

function Screen({ node }: { node: SceneNode }) {
  const paper = node.kind === "file",
    table = node.kind === "table";
  return (
    <g transform="matrix(1 .54 0 1 -49 -29)">
      <rect y="-57" x="-1" width="103" height="68" rx="3" fill="#897d74" />
      <rect y="-54" x="-4" width="103" height="68" rx="2" fill="#fff8ec" />
      <path
        fill={paper ? gold : table ? ink : "#738ea4"}
        d="M-4 -54h103v12H-4Z"
      />
      {indices(3).map((i) => (
        <circle
          key={i}
          cx={3 + 7 * i}
          cy="-48"
          r="1.9"
          fill={cream}
          stroke="none"
        />
      ))}
      {table ? (
        <g>
          <path
            d="M-4 -28H99M-4 -14H99M-4 0H99M21 -42V14"
            strokeWidth=".7"
            fill="none"
          />
          <rect
            className="bit"
            x="-3"
            y="-13"
            width="101"
            height="12"
            fill={peach}
            stroke="none"
          />
          {indices(4).map((i) => (
            <g key={i} transform={`translate(4 ${i * 14 - 32})`}>
              <text stroke="none" fontSize="9">
                {i}
              </text>
              <path d="M23 -3h28m6 0h12" strokeWidth="2" />
            </g>
          ))}
        </g>
      ) : (
        <>
          <rect x="2" y="-35" width="35" height="26" rx="2" fill="#c6ddd7" />
          {node.value === "photo.jpg" ? (
            <>
              <circle cx="27" cy="-28" r="4" fill={gold} />
              <path d="M2 -10l11-16 8 10 4-4 12 11Z" fill={sage} />
            </>
          ) : (
            <path
              d={
                paper ? "M7 -29h24m-24 7h24m-24 7h16" : "M8 -29l7 7-7 7m10 0h12"
              }
              fill="none"
              strokeWidth="2"
            />
          )}
          {indices(3).map((i) => (
            <path
              key={i}
              className="bit"
              d={`M44 ${-32 + i * 9}h${45 - i * 7}`}
              strokeWidth="3"
              stroke={i === 0 ? ink : "#aa9987"}
            />
          ))}
          <text x="2" y="6" fontSize="11" fontWeight="700" stroke="none">
            {node.value.slice(0, 14)}
          </text>
        </>
      )}
    </g>
  );
}

export function Hardware({ node }: { node: SceneNode }) {
  switch (node.kind) {
    case "cpu":
    case "cores":
      return <Chip multi={node.kind === "cores"} />;
    case "app":
    case "file":
    case "table":
      return <Screen node={node} />;
    case "ram":
      return (
        <g transform="matrix(1 -.56 0 1 -53 30)">
          <path fill="#546c60" d="M0 0v-48l5-2h106V-4l-5 4Z" />
          <rect y="-47" width="106" height="47" rx="2" fill="#91aa95" />
          {indices(5).map((i) => (
            <rect
              key={i}
              className="bit"
              x={5 + i * 20}
              y="-40"
              width="16"
              height="29"
              rx="1"
              fill="#384744"
            />
          ))}
          {indices(23).map((i) => (
            <rect
              key={i}
              x={6 + i * 4}
              y="-5"
              width="3.5"
              height="6"
              fill={gold}
              strokeWidth=".4"
            />
          ))}
        </g>
      );
    case "disk":
      return (
        <g>
          {indices(4).map((i) => (
            <g key={i} transform={`translate(0 ${-14 * i})`}>
              <path d="M-39 -10v14a39 21 0 0 0 78 0v-14" fill="#b5ada5" />
              <ellipse cy="-10" rx="39" ry="21" fill="#ded8d1" />
            </g>
          ))}
          <g transform="translate(0 -52) scale(1 .54)">
            <circle r="30" fill="none" stroke="#b5ada5" />
            <circle r="9" fill="#897f77" />
            <path className="arm" d="M40 28L14 5l19 32Z" fill={peach} />
          </g>
        </g>
      );
    case "kernel":
    case "stack":
      return (
        <g>
          {[cream, peach, node.kind === "stack" ? "#b9b5d8" : cream].map(
            (c, i) => (
              <g key={i} transform={`translate(0 ${-15 * (i + 1)})`}>
                <Slab r={32} h={15} color={c} />
              </g>
            ),
          )}
          <text
            transform={`translate(0 -44) ${plane}`}
            textAnchor="middle"
            y="5"
            fontSize="16"
            stroke="none"
            fontWeight="800"
          >
            {node.kind === "kernel" ? "OS" : "PILE"}
          </text>
          <text
            transform="matrix(1 .56 0 1 -58 -16)"
            fontSize="9"
            fontWeight="700"
            letterSpacing="1"
            stroke="none"
          >
            {node.kind === "kernel" ? "KERNEL" : "N − 1"}
          </text>
        </g>
      );
    case "process":
      return (
        <g>
          {indices(3).map((i) => (
            <g
              key={i}
              transform={`translate(${i * 23 - 61} ${i * 13 + 7}) skewY(-29)`}
            >
              <path fill={paint[i]} d="M0 0v-54h76l6 5V5H6Z" />
              <rect
                className="bit"
                x="6"
                y="-49"
                width="76"
                height="54"
                fill={paint[i]}
              />
              <text
                x="44"
                y="-30"
                fontWeight="700"
                textAnchor="middle"
                stroke="none"
              >
                P{i + 1}
              </text>
            </g>
          ))}
        </g>
      );
    case "lock":
      return (
        <g transform="translate(-32 -16) skewY(29)">
          <path
            className="shackle"
            d="M11 -36v-16a21 21 0 0 1 42 0v16"
            fill="none"
            strokeWidth="10"
            stroke="#70665d"
          />
          <path d="M0 -38l11-12h65V0L65 12H0Z" fill="#b77d4b" />
          <rect y="-38" width="65" height="50" rx="3" fill={gold} />
          <path className="bit" d="M29 -14a7 7 0 1 1 7 0l3 12H26Z" fill={ink} />
        </g>
      );
    case "cycle":
      return (
        <g transform="translate(0 -10) scale(1 .56)">
          <path
            d="M-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0"
            fill="none"
            stroke={ink}
            strokeWidth="7"
          />
          <path d="M-10 -56l20 12-20 12ZM10 56l-20-12 20-12Z" fill={peach} />
          {[-1, 1].map((s) => (
            <g key={s} transform={`translate(${s * 44} 0)`}>
              <circle r="18" fill={s === 1 ? sage : gold} />
              <text textAnchor="middle" y="6" stroke="none">
                {s === 1 ? "B" : "A"}
              </text>
            </g>
          ))}
        </g>
      );
    case "queue":
      return (
        <g transform="translate(0 -6)">
          <g transform={plane}>
            <rect
              x="-37"
              y="-17"
              width="74"
              height="34"
              fill="#cdb9a8"
              rx="5"
            />
          </g>
          {indices(3).map((i) => (
            <g
              key={i}
              className="queued"
              transform={`translate(${(i - 1) * 23} ${(i - 1) * 13 - 10})`}
            >
              <Slab r={10} h={10} color={paint[i]} />
              <text
                transform={plane}
                textAnchor="middle"
                y="4"
                fontSize="11"
                stroke="none"
              >
                {i + 1}
              </text>
            </g>
          ))}
        </g>
      );
    case "timeline": {
      const runs = Array.from(node.value.matchAll(/([ABC])(\d+)/g));
      const total = runs.reduce((s, m) => s + Number(m[2]), 0);
      return (
        <g transform="translate(-54 -29) skewY(29)">
          <rect y="-42" width="108" height="62" fill={cream} rx="3" />
          {indices(11).map((i) => (
            <path key={i} d={`M${4 + 10 * i} -32v6`} />
          ))}
          {total ? (
            runs.map((m, i) => {
              const x =
                (runs.slice(0, i).reduce((s, n) => s + Number(n[2]), 0) * 100) /
                total;
              const w = (Number(m[2]) * 100) / total;
              return (
                <g key={i}>
                  <rect
                    className="run"
                    data-start={x / 100}
                    data-duration={w / 100}
                    x={4 + x}
                    width={w}
                    y="-19"
                    height="23"
                    fill={paint["ABC".indexOf(m[1])]}
                  />
                  <text
                    stroke="none"
                    fontSize="9"
                    textAnchor="middle"
                    x={4 + x + w / 2}
                    y="-4"
                  >
                    {m[1]}
                  </text>
                </g>
              );
            })
          ) : (
            <>
              <path stroke={peach} strokeWidth="4" d="M5 -6h98" />
              <circle className="bit" cx="54" cy="-6" r="7" fill={ink} />
            </>
          )}
        </g>
      );
    }
    case "keyboard":
    case "grid": {
      const keyboard = node.kind === "keyboard";
      const cols = keyboard ? 10 : 4,
        size = keyboard ? 7 : 18;
      return (
        <g transform={`translate(0 -8) ${plane}`}>
          {indices(cols * 4).map((i) => (
            <g
              key={i}
              transform={`translate(${(i % cols) * size - (cols * size) / 2} ${(Math.floor(i / cols) - 2) * (keyboard ? 12 : 18)})`}
            >
              <rect
                width={size - 1}
                height={keyboard ? 10 : 17}
                rx="1.5"
                fill={
                  keyboard
                    ? i === 21
                      ? peach
                      : cream
                    : paint[(i * 3 + Math.floor(i / 4)) % 4]
                }
                className={
                  keyboard ? (i === 21 ? "pressed-key" : "") : "page-tile"
                }
              />
              {!keyboard && (
                <text
                  x="8"
                  y="12"
                  textAnchor="middle"
                  fontSize="9"
                  stroke="none"
                >
                  {i}
                </text>
              )}
            </g>
          ))}
        </g>
      );
    }
  }
}
