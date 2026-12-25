import type { SceneNode } from "@/lib/db/schema";
import { Hardware, Slab } from "./hardware";

type Accessory = [SceneNode["kind"], string];
const peripherals: Record<string, [Accessory, Accessory]> = {
  "role-du-systeme": [
    ["cpu", "CPU"],
    ["disk", "Stockage"],
  ],
  touche: [
    ["cpu", "CPU"],
    ["ram", "Tampon"],
  ],
  architecture: [
    ["cpu", "CPU"],
    ["disk", "Périphérique"],
  ],
  pilotes: [
    ["queue", "File de requêtes"],
    ["ram", "Cache"],
  ],
  "appels-systeme": [
    ["cpu", "CPU"],
    ["file", "Fichier"],
  ],
  conteneurs: [
    ["app", "Service A"],
    ["app", "Service B"],
  ],
  "machines-virtuelles": [
    ["disk", "Disque"],
    ["ram", "Mémoire"],
  ],
  services: [
    ["file", "Dossier.pdf"],
    ["ram", "Tampon"],
  ],
  modes: [
    ["cpu", "CPU"],
    ["ram", "Pages"],
  ],
};
const files = ["inodes", "fichiers", "allocation", "journal", "permissions"];
const triangle = [
  [113, 231],
  [310, 121],
  [507, 231],
];
const network = [
  [113, 238],
  [310, 148],
  [507, 238],
];
const layers = [
  [388, 97],
  [303, 187],
  [215, 275],
];

export function layoutFor(slug: string) {
  const accessories = peripherals[slug];
  const layered = files.includes(slug);
  const anchors = layered ? layers : accessories ? network : triangle;
  return { anchors, layered, accessories };
}

export function Satellites({ items }: { items: Accessory[] }) {
  return (
    <>
      {items.map(([kind, label], i) => {
        const x = i === 0 ? 125 : 495;
        return (
          <g key={i} className="peripheral">
            <path d={`M310 148 L${x} 68`} stroke="#84624c" strokeWidth="5" />
            <path
              className="bus"
              d={`M310 148 L${x} 68`}
              stroke="#ffad72"
              strokeWidth="3"
              strokeDasharray="9 7"
            />
            <g transform={`translate(${x} 68)`}>
              <g className="satellite">
                <g transform="scale(.68)">
                  <Slab color="#cbbfb1" />
                  <Hardware
                    node={{ kind, label, value: label, goal: "", body: "" }}
                  />
                </g>
                <text
                  textAnchor="middle"
                  y="66"
                  fill="#e7d8c7"
                  stroke="none"
                  fontSize="16"
                >
                  {label}
                </text>
              </g>
            </g>
          </g>
        );
      })}
    </>
  );
}

export function Shelf({ index, active }: { index: number; active: boolean }) {
  return (
    <g>
      <path
        d="M-122 -21l56 -31 188 104 -56 31Z"
        fill={active ? "#f4c59c" : "#dfcfc0"}
      />
      <path
        d="M-122 -21l188 104v14L-122 -7Z"
        fill={active ? "#d99060" : "#bdaba0"}
      />
      <path d="M66 83l56 -31v14L66 97Z" fill="#95877d" />
      <g transform="translate(-68 -30) scale(.5)">
        {index === 2 ? (
          <Hardware
            node={{ kind: "disk", value: "", label: "", body: "", goal: "" }}
          />
        ) : (
          <Hardware
            node={{
              kind: index === 0 ? "app" : "table",
              value: index === 0 ? "Unix" : "",
              label: "",
              body: "",
              goal: "",
            }}
          />
        )}
      </g>
    </g>
  );
}
