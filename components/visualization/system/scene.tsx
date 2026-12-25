"use client";

import { useId, useState, useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import {
  Apps,
  Base,
  colors,
  Device,
  Frames,
  Monitor,
  Scheduler,
} from "./parts";
import { Slab } from "../hardware";
import {
  appRoutes,
  describe,
  duration,
  flows,
  receiver,
  slice,
  type Transfer,
} from "./flow";
import "./system.css";

gsap.registerPlugin(useGSAP);
const views = [
  "-125 -23 975 650",
  "-108 -12 948 632",
  "-108 -12 948 632",
  "275 -3 510 340",
  "37 192 402 268",
  "206 80 648 432",
  "-136 -44 1020 680",
];
const chapters = [
  [
    2,
    160,
    11,
    64,
    "Processus et threads",
    "Les processus regroupent les ressources de chaque programme.",
  ],
  [
    3,
    635,
    31,
    49,
    "Ordonnancement",
    "L’ordonnanceur attribue le prochain créneau du CPU.",
  ],
  [
    4,
    400,
    -19,
    48,
    "Concurrence",
    "Les tâches doivent coordonner leurs accès aux données partagées.",
  ],
  [
    5,
    273,
    456,
    -62,
    "Mémoire",
    "Chaque processus accède à ses pages autorisées.",
  ],
  [
    6,
    678,
    383,
    -40,
    "E/S et stockage",
    "Les pilotes communiquent avec les périphériques.",
  ],
  [
    7,
    519,
    267,
    46,
    "Systèmes de fichiers",
    "Le système de fichiers relie les noms aux données stockées.",
  ],
  [
    8,
    322,
    164,
    61,
    "Protection",
    "Le noyau vérifie les droits de chaque demande.",
  ],
] as const;
const tones = {
  call: "#372f2b",
  data: "#276c75",
  ok: "#407550",
  error: "#a53b30",
  cpu: "#ecae7c",
};
function Signal({ signal }: { signal: Transfer }) {
  const { label, kind, path } = signal;
  const width = label.length * 9 + 24;
  return (
    <g pointerEvents="none" className="signal">
      <path d={path} fill="none" stroke="none" />
      <g opacity="0">
        <rect
          x={-width / 2}
          y="-13"
          width={width}
          height="26"
          rx="13"
          fill={tones[kind]}
          stroke="#ffede1"
        />
        <text
          textAnchor="middle"
          y="5.5"
          fontSize="16"
          stroke="none"
          fill={kind === "cpu" ? "#30241e" : "white"}
          fontWeight="650"
        >
          {label}
        </text>
      </g>
    </g>
  );
}

export function SystemScene({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<SVGSVGElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const slider = useRef<HTMLInputElement>(null);
  const turn = Math.floor(time / slice) % 3;
  const chapter = Math.min(
    chapters.length - 1,
    Math.floor((time * chapters.length) / duration),
  );
  const id = useId();
  const activeApp = step === 3 ? 0 : time < 2.5 ? 0 : time < 6.6 ? 1 : 2;
  const info = step === 7 ? chapters[chapter][5] : describe(step, time);
  const target = time % 6 < 3 ? 6 : 5;
  const allowed = time < 8.5;
  const status =
    time < 1.5 || (time >= 8.5 && time < 10)
      ? "open(…)"
      : !allowed
        ? "open → EACCES"
        : time < 3.2
          ? "open → fd 3"
          : time < 6.5
            ? "read(3, …)"
            : "4 096 octets";
  const flow = flows[step - 1];
  useGSAP(
    () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(camera.current, {
        attr: { viewBox: views[step - 1] },
        duration: reduced ? 0 : 0.85,
        ease: "power3.inOut",
        overwrite: true,
      });
    },
    { scope: root, dependencies: [step] },
  );
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const clock = { time: 0 };
      const markers = q(".bus-light");
      const hand = q(".hand")[0];
      const packets = q(".signal").map((group, i) => {
        const path = group.querySelector("path") as SVGPathElement;
        return {
          badge: group.querySelector("g")!,
          path,
          length: path.getTotalLength(),
          signal: flow[i],
        };
      });
      // Keep React updates at the discrete state changes. SVG motion stays frame-accurate.
      let lastTick = -1;
      function draw() {
        const t = clock.time;
        const tick = Math.min(duration * 10 - 1, Math.floor(t * 10));
        if (tick !== lastTick) {
          setTime(tick / 10);
          lastTick = tick;
        }
        if (slider.current) slider.current.value = String(t);
        const phase = (t % slice) / slice;
        markers.forEach((marker, i) => {
          const f = (phase + i * 0.5) % 1;
          marker.setAttribute("cx", String(i ? 400 + 240 * f : 160 + 240 * f));
          marker.setAttribute("cy", String(i ? 263 - 124 * f : 139 + 124 * f));
        });
        hand.setAttribute("transform", `rotate(${(360 * t) / slice})`);
        for (const { badge, path, length, signal } of packets) {
          const f = (t - signal.at) / signal.seconds;
          if (f <= 0 || f >= 1) {
            badge.setAttribute("opacity", "0");
            continue;
          }
          const point = path.getPointAtLength(
            length * (signal.reverse ? 1 - f : f),
          );
          badge.setAttribute("transform", `translate(${point.x} ${point.y})`);
          badge.setAttribute(
            "opacity",
            String(Math.min(1, 12 * f, 12 * (1 - f))),
          );
        }
      }
      const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: draw });
      animation.current = tl;
      tl.to(clock, { time: duration, duration, ease: "none" }, 0);
      if (step === 5)
        tl.fromTo(
          q(".attempt"),
          { strokeDashoffset: 1 },
          { strokeDashoffset: 0, duration: 3, repeat: 3, ease: "none" },
          0,
        );
      if (step <= 3) {
        for (const signal of flow) {
          const end = signal.reverse ? signal.at : signal.at + signal.seconds;
          const node = receiver(signal);
          tl.to(
            q(node),
            { y: -4, duration: 0.14, repeat: 1, yoyo: true },
            Math.min(end, duration - 0.29),
          );
        }
      }
      draw();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) tl.time(1);
      else tl.play();
      setPlaying(!reduced);
    },
    { scope: root, dependencies: [step, flow], revertOnUpdate: true },
  );
  return (
    <div ref={root} className="system-scene">
      <svg
        ref={camera}
        viewBox={views[0]}
        aria-label="Machine isométrique pilotée par le noyau"
        className="system-view"
        fill="#352e29"
        stroke="#4a3c32"
        strokeWidth="1.2"
        strokeLinejoin="round"
      >
        <defs>
          <pattern
            id={id}
            width="56"
            height="31.36"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 0L56 31.36M0 31.36L56 0"
              stroke="#f3d7c5"
              opacity=".055"
            />
          </pattern>
        </defs>
        <rect
          x="-200"
          y="-120"
          width="1200"
          height="890"
          fill={`url(#${id})`}
          stroke="none"
        />
        <g>
          <path d="M-175 228L780 763V850H-175Z" fill="#f0d2b3" opacity=".05" />
          <path
            d="M-170 231L91 377M186 430L760 751"
            stroke="#907c6c"
            strokeWidth="12"
          />
          <path
            d="M-170 227L91 373M186 426L760 747"
            stroke="#dfcbb9"
            strokeWidth="7"
            strokeDasharray="39 1"
          />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={appRoutes[i]}
              fill="none"
              stroke={i === activeApp ? "#f09865" : "#847364"}
              strokeDasharray="7 6"
              strokeWidth="2.5"
            />
          ))}
          <Apps app={activeApp} />
        </g>
        {[
          "160 139",
          "400 84",
          "640 139",
          "232 359",
          ...(step === 6 ? ["656 295", "563 363", "470 431"] : ["568 359"]),
        ].map((end) => (
          <g key={end}>
            <path d={`M400 263L${end}`} stroke="#814b32" strokeWidth="8" />
            <path d={`M400 263L${end}`} stroke="#ee9c69" strokeWidth="4.5" />
          </g>
        ))}
        {step < 4 &&
          [0, 1].map((i) => (
            <circle
              key={i}
              className="bus-light"
              r="5"
              fill="#fff5dc"
              stroke="#b76037"
              strokeWidth="2"
            />
          ))}
        <g className="component" transform="translate(400 84) scale(1.34)">
          <g className="cpu-unit">
            <Device kind="cpu" />
          </g>
        </g>
        <g className="component">
          <Base x={160} y={139} label="Processus" scale={1.08}>
            <Device kind="process" />
          </Base>
        </g>
        <g className="component">
          <Scheduler turn={turn} />
        </g>
        <g className="component" transform="translate(400 263) scale(1.16)">
          <Slab r={42} h={16} color="#d2bfb0" />
          <g className="kernel-unit">
            <Device kind="kernel" />
          </g>
        </g>
        <g className="component">
          <Base x={232} y={359} label="Mémoire">
            {step === 5 ? (
              <Frames target={target} />
            ) : (
              <g className="ram-unit">
                <Device kind="ram" />
              </g>
            )}
          </Base>
        </g>
        {step === 6 ? (
          <g>
            <g className="expanded">
              <Base x={656} y={295} scale={0.71} label="Écran">
                <Monitor
                  value={time < 3.5 ? "" : time < 10.7 ? "A" : "photo.jpg"}
                />
              </Base>
            </g>
            <g className="expanded">
              <Base x={563} y={363} scale={0.71} label="Stockage">
                <Device kind="disk" />
              </Base>
            </g>
            <g className="expanded">
              <Base x={470} y={431} scale={0.71} label="Clavier">
                <Device kind="keyboard" />
              </Base>
            </g>
          </g>
        ) : (
          <g className="component io-unit">
            <Base x={568} y={359} label="Périphériques">
              <g transform="translate(-35 -13) scale(.62)">
                <Device kind="disk" />
              </g>
              <g transform="translate(28 14) scale(.83)">
                <Monitor value={step === 1 && time >= 8 ? "photo.jpg" : ""} />
              </g>
            </Base>
          </g>
        )}
        {step === 3 && (
          <>
            <g transform="translate(571 473)" stroke="none">
              <rect
                x="-115"
                width="230"
                height="40"
                y="-20"
                rx="9"
                fill={allowed ? "#263e38" : "#552f28"}
              />
              <text
                fontFamily="monospace"
                fontSize="18"
                textAnchor="middle"
                y="6"
                fill={allowed ? "#abebd4" : "#ffac92"}
              >
                {status}
              </text>
            </g>
          </>
        )}
        {step === 4 && time % slice >= 1.1 && (
          <>
            <g className="result" transform="translate(400 143)" stroke="none">
              <rect
                x="-18"
                y="-11"
                width="36"
                height="22"
                rx="11"
                fill={colors[turn]}
              />
              <text textAnchor="middle" y="5" fontSize="13" fontWeight="700">
                P{turn + 1}
              </text>
            </g>
          </>
        )}
        {flow.map((signal, i) => (
          <Signal key={i} signal={signal} />
        ))}
        {step === 7 &&
          chapters.map(([n, x, y, length, title], i) => (
            <g key={n} transform={`translate(${x} ${y})`} className="pin">
              <path d={`M0 0v${length}`} stroke="#d9b594" strokeWidth="2" />
              <rect
                x={-title.length * 4.4 - 26}
                y="-15"
                width={title.length * 8.8 + 52}
                height="30"
                rx="15"
                fill={chapter === i ? "#f6a87e" : "#f2e6dc"}
              />
              <text
                textAnchor="middle"
                stroke="none"
                y="5"
                fontWeight="650"
                fontSize="16"
              >
                {n} · {title}
              </text>
            </g>
          ))}
      </svg>
      <div className="system-controls">
        <button
          className="system-play"
          aria-label={playing ? "Pause" : "Lecture"}
          onClick={() => {
            animation.current?.paused(playing);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          ref={slider}
          aria-label="Position dans la démonstration"
          type="range"
          min="0"
          max={duration}
          step="0.05"
          defaultValue="0"
          onChange={(e) => {
            animation.current?.pause().time(Number(e.target.value));
            setPlaying(false);
          }}
        />
        <button
          aria-label="Rejouer"
          onClick={() => {
            animation.current?.restart();
            setPlaying(true);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <p>{info}</p>
    </div>
  );
}
