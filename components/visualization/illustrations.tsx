import type { Part, Point } from "../course/storyboard";

// Ground axes in screen pixels. Height moves an object vertically.
export function iso([x, z, h = 0]: Point) {
  return [72 * x - 50 * z, 29 * x + 41 * z - 63 * h] as const;
}
const ink = "#463933";
const ivory = "#ecddcf";
const apricot = "#e59b71";
const letters = {
  fontFamily: "Inter, sans-serif",
  fontWeight: 650,
  fill: "#392e28",
  textAnchor: "middle",
  stroke: "none",
} as const;
function Slab({
  w,
  d,
  h,
  color,
  label = "",
  edge = "",
}: {
  w: number;
  d: number;
  h: number;
  color: string;
  label?: string;
  edge?: string;
}) {
  const x = w * 36,
    z = d * 25;
  const a = (x * 29) / 72,
    b = z * 0.82;
  const front = `M${-x - z} ${-a + b}l${2 * x} ${2 * a}v${h}l${-2 * x} ${-2 * a}Z`;
  const side = `M${x - z} ${a + b}l${2 * z} ${-2 * b}v${h}l${-2 * z} ${2 * b}Z`;
  return (
    <g
      transform={`translate(0 ${-h})`}
      stroke={ink}
      strokeWidth={1.3}
      strokeLinejoin="round"
      fill={color}
    >
      <path d={front} />
      <path d={side} />
      <path d={front} fill="#553728" fillOpacity=".12" />
      <path d={side} fill="#392419" fillOpacity=".24" />
      <path
        d={`M${-x - z} ${-a + b}L${z - x} ${-a - b} ${x + z} ${a - b} ${x - z} ${a + b}Z`}
      />
      <path
        d={`M${-x - z + 4} ${-a + b}l${2 * x - 4} ${2 * a - 2} ${2 * z - 5} ${-2 * b + 4}`}
        stroke="white"
        opacity=".5"
        fill="none"
      />
      {label && (
        <text
          {...letters}
          transform="matrix(1 .403 -.5 .85 0 0)"
          fontSize={Math.min(23, d * 32, (112 * w) / label.length)}
          dy=".35em"
        >
          {label}
        </text>
      )}
      {edge && (
        <text
          {...letters}
          transform={`translate(${-z} ${b + h / 2}) skewY(22)`}
          fontSize={Math.min(h * 0.84, (108 * w) / edge.length)}
          dy=".34em"
        >
          {edge}
        </text>
      )}
    </g>
  );
}
function Monitor({ label, color }: { label: string; color: string }) {
  return (
    <g transform="translate(-48 -77) skewY(22)" stroke={ink} strokeWidth="1.6">
      <rect x="4" y="-3" width="96" height="64" rx="3" fill="#99877a" />
      <rect width="96" height="64" rx="3" fill="#fff8ee" />
      <path d="M1 11V1H95V11Z" fill={color} />
      {[6, 13, 20].map((x) => (
        <circle key={x} cx={x} cy="6" r="2" fill={ink} stroke="none" />
      ))}
      <text {...letters} x="48" y="31" fontSize="14">
        {label}
      </text>
      {[60, 43, 72].map((w, i) => (
        <path
          data-text-line=""
          key={i}
          d={`M10 ${40 + i * 7}h${w}`}
          stroke={i === 1 ? apricot : "#84788d"}
          strokeWidth="3"
        />
      ))}
    </g>
  );
}
function Processor({
  label,
  w,
  color,
}: {
  label: string;
  w: number;
  color: string;
}) {
  return (
    <g>
      <Slab w={w} d={1.2} h={12} color="#837972" />
      {Array.from({ length: 10 }, (_, i) => (
        <path
          key={i}
          d={`M${(i - 4.5) * w * 6.8 - 30} ${(i - 4.5) * w * 2.74 + 16}l-6 5v6`}
          stroke="#cfc4b7"
          strokeWidth="4"
          fill="none"
        />
      ))}
      <g transform="translate(0 -13)">
        <Slab w={w * 0.88} d={1} h={10} color={color} label={label} />
      </g>
      <circle
        data-led=""
        cx={w * 31 - 30}
        cy={w * 12 + 15}
        r="3.6"
        fill="#98faab"
      />
    </g>
  );
}
export function Illustration({ part, slug }: { part: Part; slug: string }) {
  const { w, d, h, color: raw, label, model, frames } = part;
  const color = raw === "#ffad68" ? apricot : raw === "#f6eadc" ? ivory : raw;
  const base = <Slab w={w} d={d} h={19} color={ivory} edge={label} />;
  if (model === "chip" && slug !== "mutex")
    return <Processor label={label} w={w} color={color} />;
  if (model === "screen")
    return (
      <>
        {base}
        <g transform="translate(0 -20)">
          <Monitor label={label} color={color} />
        </g>
      </>
    );
  if (model === "person" || (slug === "mutex" && model === "chip"))
    return (
      <>
        {base}
        <g stroke={ink} strokeWidth="1.5" transform="translate(0 -23)">
          <ellipse rx="21" ry="10" fill="#cbb9a8" />
          <rect x="-16" y="-48" width="32" height="48" rx="13" fill={color} />
          <circle cy="-53" r="14" fill="#fff0de" />
          <text {...letters} fontSize="17" y="-15">
            {label[0]}
          </text>
        </g>
      </>
    );
  if (model === "lock")
    return (
      <>
        {base}
        <g transform="translate(0 -22) skewY(22)" stroke={ink}>
          <path
            data-shackle=""
            d="M-17 -31V-52a17 17 0 0 1 34 0V-30"
            fill="none"
            strokeWidth="7"
          />
          <rect
            x="-29"
            y="-42"
            width="58"
            height="42"
            rx="5"
            fill={color}
            strokeWidth="2"
          />
          <circle cy="-25" r="6" fill={ink} />
          <path d="M0 -25v14" strokeWidth="5" />
        </g>
      </>
    );
  if (model === "drive")
    return (
      <>
        {base}
        <g stroke={ink}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${-22 - i * 14})`}>
              <path d="M-38 -14V0A38 15 0 0 0 38 0V-14" fill="#b2a8a1" />
              <ellipse cy="-14" rx="38" ry="15" fill="#e3dcd2" />
              <circle data-led="" cx="21" cy="5" r="3" fill="#acffa6" />
            </g>
          ))}
          <g transform="translate(0 -65) scale(1 .39)">
            <path
              data-spindle=""
              stroke="#998a7d"
              strokeWidth="4"
              d="M-26 0A26 26 0 0 1 20 -16"
              fill="none"
            />
          </g>
        </g>
      </>
    );
  if (model === "paper" || model === "folder")
    return (
      <>
        {base}
        <g
          transform="translate(-36 -95) skewY(22)"
          stroke={ink}
          strokeWidth="1.5"
        >
          {model === "folder" && (
            <path d="M-4 66V-6H28L38 5H77V66Z" fill={apricot} />
          )}
          <rect width="72" height="70" fill="#fff9ee" />
          {[48, 55, 38, 50].map((v, i) => (
            <path
              data-text-line=""
              key={i}
              d={`M8 ${12 + i * 10}h${v}`}
              stroke="#77697d"
              strokeWidth="3"
            />
          ))}
          {model === "folder" && (
            <path d="M0 72L-13 23H60L72 72Z" fill="#efbd81" />
          )}
        </g>
      </>
    );
  if (model === "stack")
    return (
      <>
        {base}
        {[0, 1, 2].map((i) => (
          <g data-layer="" key={i} transform={`translate(0 ${-20 - i * 13})`}>
            <Slab
              w={w * 0.78}
              d={0.85}
              h={12}
              color={i === 1 ? ivory : color}
              label={i === 2 ? label : ""}
            />
          </g>
        ))}
      </>
    );
  if (model === "key")
    return <Slab w={w} d={d} h={12} color={color} label={label} />;
  if (slug === "mutex" && label === "7" && frames.length === 1)
    return (
      <g>
        <Slab w={1.32} d={1.05} h={71} color={apricot} />
        <g transform="translate(-26 -14) skewY(22)">
          <rect x="-40" y="-48" width="80" height="49" rx="4" fill={ink} />
          <text data-count="" {...letters} fill="#fff5df" fontSize="36" y="-11">
            7
          </text>
        </g>
      </g>
    );
  const glass = slug === "machines-virtuelles" && label === "" && w > 2;
  return (
    <>
      <Slab
        w={w}
        d={d}
        h={Math.max(5, 63 * h)}
        color={label === "Hyperviseur" ? apricot : color}
        label={label}
      />
      {glass && (
        <path
          d="M-162 -20V-125L-54 -213 162 -126V-20L54 68Z M-162 -125L54 -38 162 -126M54 -38V68"
          stroke="#739ac7"
          strokeWidth="1.8"
          fill="#9abcff"
          fillOpacity=".15"
        />
      )}
    </>
  );
}
