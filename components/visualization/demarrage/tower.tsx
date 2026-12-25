import { inspect, progress } from "./sequence";
const mint = "#89edc7",
  amber = "#ffba73";
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function Tower({ time: t }: { time: number }) {
  const { blocks, powered } = inspect(t);
  return (
    <g>
      <path fill="#100e0d" opacity=".6" d="M13 368L249 427 365 371 124 309Z" />
      <path fill="#ffead2" d="M25 84L109 42 344 98 260 140Z" />
      {range(10).map((i) => (
        <path
          key={i}
          d={`M${61 + i * 10} ${83 + i * 2.4}l53 -26`}
          stroke="#a18c78"
          strokeWidth="4"
        />
      ))}
      <g transform="matrix(1 .24 0 1 25 84)">
        <rect width="235" height="270" fill="#c7af98" />
        <rect x="10" y="11" width="215" height="246" rx="6" fill="#4a433e" />
        <rect x="18" y="18" width="199" height="231" rx="5" fill="#304743" />
        {[24, 210].flatMap((x) =>
          [26, 241].map((y) => (
            <circle key={x + "-" + y} cx={x} cy={y} r="3" fill="#e3caba" />
          )),
        )}
        {range(5).map((i) => (
          <path
            key={i}
            d={`M${29 + i * 6} 46v${56 + i * 4}l22 22H144M${120 + i * 6} 222v-40l-16 -16H28`}
            stroke="#66877a"
            fill="none"
            strokeWidth="2"
          />
        ))}
        {["M68 143V73H93", "M126 72H181", "M124 83H146V211H108"].map((d, i) => (
          <g key={d} fill="none">
            <path d={d} stroke="#1e302b" strokeWidth="7" />
            <path
              d={d}
              pathLength="1"
              strokeDasharray="1"
              strokeDashoffset={1 - progress(t, [2.5, 4, 5][i], [4, 5, 6][i])}
              stroke={mint}
              strokeWidth="3"
            />
          </g>
        ))}
        <g transform="translate(105 72)">
          <circle
            r="44"
            fill="#202a29"
            stroke={powered ? amber : "#86786f"}
            strokeWidth="4"
          />
          <g data-fan="">
            {range(7).map((i) => (
              <path
                key={i}
                transform={`rotate(${(i * 360) / 7})`}
                d="M0 -6Q-19 -19 -7 -38Q12 -41 18 -31Q3 -27 6 -6Z"
                fill={powered ? "#efac78" : "#9c897b"}
              />
            ))}
          </g>
          <circle r="16" fill="#ebdfd0" />
          <text
            y="5"
            textAnchor="middle"
            fontSize="12"
            stroke="none"
            fontWeight="700"
          >
            CPU
          </text>
        </g>
        {range(8).map((i) => (
          <path
            key={i}
            d={`M${36 + 9 * i} 122v52`}
            strokeWidth="5"
            stroke="#d9bf88"
          />
        ))}
        <rect
          x="29"
          y="129"
          width="79"
          height="37"
          rx="4"
          fill={t >= 2.5 && t < 6 ? amber : "#252526"}
        />
        <text
          x="68"
          y="154"
          textAnchor="middle"
          fontWeight="700"
          stroke="none"
          fontSize="21"
          fill={t >= 2.5 && t < 6 ? "#45332a" : "#f2e9de"}
        >
          UEFI
        </text>
        <rect
          x="161"
          y="35"
          width="45"
          height="149"
          rx="4"
          fill={t >= 4 ? "#80c6ac" : "#778980"}
        />
        <text
          x="184"
          y="27"
          textAnchor="middle"
          fill="#fff2d7"
          fontSize="16"
          fontWeight="700"
          stroke="none"
        >
          RAM
        </text>
        {range(4).map((i) => (
          <rect
            key={i}
            x="168"
            y={43 + i * 35}
            width="31"
            height="27"
            rx="3"
            fill={i < blocks ? (i === 3 ? amber : mint) : "#243331"}
          />
        ))}
        <path
          d="M183 184V211H111"
          fill="none"
          stroke="#182925"
          strokeWidth="10"
        />
        <path
          d="M183 184V211H111"
          fill="none"
          stroke={t >= 6 ? mint : "#79847c"}
          strokeWidth="4"
        />
        <g opacity={t >= 6 && t < 10 ? 1 : 0} data-copy="">
          <rect
            x="-10"
            y="-8"
            width="20"
            height="16"
            rx="3"
            fill={blocks === 3 ? amber : mint}
          />
        </g>
        <rect
          x="29"
          y="190"
          width="88"
          height="44"
          rx="5"
          fill={t >= 5 ? "#ffbb80" : "#c3b6a8"}
        />
        <text
          x="73"
          y="218"
          textAnchor="middle"
          fontSize="21"
          fontWeight="700"
          stroke="none"
        >
          SSD
        </text>
      </g>
      <g transform="matrix(1 -.5 0 1 260 140)">
        <rect width="84" height="270" fill="#eed8bf" />
        <circle cx="42" cy="42" r="25" fill="#736055" />
        <g data-button="">
          <circle cx="42" cy="40" r="21" fill={powered ? mint : "#ffb17b"} />
          <path
            d="M42 27v12M35 33a11 11 0 1 0 14 0"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        </g>
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx={27 + i * 15}
            cy="85"
            r="4"
            fill={t >= 1 + i * 0.4 ? mint : "#645550"}
          />
        ))}
        {range(14).map((i) => (
          <rect
            key={i}
            x="13"
            y={111 + i * 10}
            width="58"
            height="5"
            rx="2"
            fill="#887363"
          />
        ))}
      </g>
    </g>
  );
}
