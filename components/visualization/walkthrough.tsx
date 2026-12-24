"use client";
import { useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { storyboard, type Part } from "../course/storyboard";
import type { Sequence } from "./sequences";
import { attention } from "./attention";
import { Evidence, type Display } from "./evidence";
import { Illustration, iso } from "./illustrations";

gsap.registerPlugin(useGSAP);
type Story = ReturnType<typeof storyboard>;
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
function pose({ frames, payload }: Part, t: number) {
  const next = frames.findIndex((f) => f.at > t);
  const a = frames[next < 0 ? frames.length - 1 : Math.max(0, next - 1)],
    b = next < 0 ? a : frames[next];
  const progress = clamp((t - a.at) / (b.at - a.at || 1));
  const u = payload ? progress : smooth(progress);
  const [x, y] = iso(a.point),
    [tx, ty] = iso(b.point);
  const arc =
    Math.min(23, Math.hypot(tx - x, ty - y) * 0.16) *
    Math.sin(Math.PI * progress);
  const scale = a.scale + (b.scale - a.scale) * u;
  return `translate(${x + (tx - x) * u} ${y + (ty - y) * u - arc}) scale(${scale})`;
}
function bounds({ parts, tracks }: Story) {
  let left = Infinity,
    top = Infinity,
    right = -Infinity,
    bottom = -Infinity;
  for (const part of parts) {
    const w = Math.max(56, 36 * part.w + 25 * part.d);
    const h = 15 * part.w + 21 * part.d;
    for (const f of part.frames) {
      const [x, y] = iso(f.point);
      left = Math.min(left, x - w);
      right = Math.max(right, x + w);
      const clearance =
        part.model !== "tile"
          ? 87
          : part.w === 3 && part.d === 2.15
            ? 135
            : part.payload
              ? 72
              : 45;
      top = Math.min(top, y - h - clearance);
      bottom = Math.max(bottom, y + h);
    }
  }
  for (const line of tracks)
    for (const p of line) {
      const [x, y] = iso(p);
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  // Leave room for the camera move, including turns in the wiring.
  const padX = (right - left) * 0.065 + 10,
    padY = (bottom - top) * 0.065 + 10;
  return [
    left - padX,
    top - padY,
    right - left + 2 * padX,
    bottom - top + 2 * padY,
  ];
}
function Packet({ part }: { part: Part }) {
  if (part.w < 0.5)
    return (
      <g>
        <rect
          x="-15"
          y="-22"
          width="30"
          height="25"
          rx="4"
          fill={part.color}
          stroke="#43352c"
        />
        <text
          y="-4"
          fill="#33261e"
          textAnchor="middle"
          fontWeight="bold"
          fontSize="16"
        >
          {part.label}
        </text>
      </g>
    );
  const width = part.label.length * 11 + 24;
  const blocked = /refus|absent|erreur/i.test(part.label);
  return (
    <g transform="translate(0 -22)">
      <rect
        x={-width / 2}
        y="-16"
        width={width}
        height="32"
        rx="12"
        stroke="#fff0dd"
        strokeWidth="1.7"
        fill={blocked ? "#964b36" : "#433b36"}
      />
      <text
        y="6"
        textAnchor="middle"
        fill="#fff3e6"
        fontSize="18"
        fontWeight="650"
      >
        {part.label}
      </text>
    </g>
  );
}
function compose(
  svg: SVGSVGElement,
  story: Story,
  slug: string,
  position: number,
  range: HTMLInputElement,
  clock: HTMLOutputElement,
  display: Display,
) {
  const items = story.parts.map((part, i) => ({
    part,
    el: svg.querySelector<SVGGElement>(`[data-part="${i}"]`)!,
  }));
  const cues = attention(slug, position);
  let lastCue = -1;
  const count = svg.querySelector("[data-count]");
  const wait = svg.querySelector("[data-wait]");
  const pages = svg.querySelectorAll("[data-page]");
  const trace = story.trace;
  const total = Number(trace?.at(-1)?.[0] ?? 0);
  const duration = total
    ? Math.max(8, total * 0.75)
    : slug === "allocation" || slug === "mutex"
      ? 9
      : 7.5;
  const state = { t: 0 };
  const tl = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2.4 });
  const draw = () => {
    const t = state.t;
    const cueIndex = cues.findLastIndex(([at]) => at <= t);
    if (cueIndex !== lastCue) {
      const [, ...names] = cues[cueIndex];
      for (const { part, el } of items) {
        if (part.payload) continue;
        const focus = names.length === 0 || names.includes(part.label);
        el.style.opacity = focus ? "1" : ".42";
      }
      lastCue = cueIndex;
    }
    display.seek(t);
    range.value = String(Math.round(t * 1000));
    const time = t * total;
    const current = trace?.find(([until]) => time < Number(until));
    clock.value = total
      ? `${time.toFixed(1).replace(".", ",")} ms · ${current?.[1] ?? "Fin"}`
      : slug === "dma" && position === 2
        ? `${items.filter(({ part }) => part.payload && part.frames.at(-1)!.at <= t).length * 512} / 4 096 octets`
        : "";
    for (const { part, el } of items) {
      if (part.frames.length > 1) el.setAttribute("transform", pose(part, t));
      if (part.payload && part.w >= 0.5)
        el.setAttribute(
          "opacity",
          String(clamp(1 - (t - part.frames.at(-1)!.at - 0.045) * 14)),
        );
    }
    if (slug === "mutex") {
      const a = t < 0.46;
      clock.value =
        position === 1
          ? t < 0.65
            ? "Lecture en cours"
            : t < 0.88
              ? "A lit 7"
              : "A et B ont lu 7"
          : position === 2
            ? a
              ? "A calcule 7 + 1"
              : t < 0.91
                ? "A écrit 8"
                : "B écrase 8 par 8"
            : a
              ? "A travaille · B attend"
              : t < 0.91
                ? "B reprend et lit 8"
                : "B écrit 9";
    }
    if (slug === "allocation" && position === 6) {
      const scanned = Math.min(
        16,
        Math.max(0, Math.floor((t - 0.1) / 0.049) + 1),
      );
      clock.value =
        scanned +
        " / 16 · " +
        items.slice(0, scanned).filter(({ part }) => part.label === "0")
          .length +
        " libres";
    }
    if (slug === "threads" && position > 1)
      clock.value =
        items.filter(
          ({ part }) =>
            part.w < 0.5 && part.payload && part.frames.at(-1)!.at <= t,
        ).length + " / 8 lignes";
    if (wait)
      wait.setAttribute(
        "opacity",
        String(clamp((0.48 - t) * 25) * clamp(t * 12)),
      );
    if (slug === "machines-virtuelles")
      pages.forEach((page, i) => {
        const active =
          position === 3
            ? t > i * 0.1 + 0.32 && i < 6
            : t > 0.68 && (position === 1 ? i < 2 : i >= 2 && i < 6);
        page.setAttribute("opacity", active ? "1" : "0");
      });
    if (count)
      count.textContent =
        position === 1 || t < 0.46
          ? "7"
          : position === 3 && t >= 0.91
            ? "9"
            : "8";
  };
  tl.to(state, { t: 1, duration, ease: "none", onUpdate: draw }, 0);
  const effect = (selector: string, vars: gsap.TweenVars, time: number) => {
    const nodes = svg.querySelectorAll(selector);
    if (nodes.length) tl.to(nodes, vars, time * duration);
  };
  effect(
    "[data-led]",
    { opacity: 0.15, yoyo: true, repeat: 9, duration: 0.24 },
    0.05,
  );
  effect(
    "[data-spindle]",
    {
      rotation: 720,
      transformOrigin: "50% 50%",
      duration: duration * 0.76,
      ease: "power1.inOut",
    },
    0.06,
  );
  effect(
    "[data-text-line]",
    {
      scaleX: 0.04,
      transformOrigin: "left center",
      stagger: 0.07,
      yoyo: true,
      repeat: 1,
      duration: 0.32,
    },
    0.65,
  );
  effect(
    "[data-layer]",
    { y: "-=10", stagger: 0.09, yoyo: true, repeat: 1, duration: 0.27 },
    0.56,
  );
  effect(
    "[data-wire]",
    { attr: { "stroke-dashoffset": -112 }, ease: "none", duration },
    0,
  );
  for (const { part, el } of items) {
    const shake = (at: number) =>
      tl.to(
        el.firstElementChild,
        { x: 4, duration: 0.045, repeat: 7, yoyo: true, ease: "sine.inOut" },
        at * duration,
      );
    if (
      /Refus|Absent|Attend |Bloqué/.test(part.label) ||
      (slug === "interblocage" && position === 2 && part.model === "lock")
    )
      shake(0.69);
    if (slug === "interruptions" && position === 1 && part.label === "CPU")
      shake(0.88);
    if (
      slug === "permissions" &&
      / · 0$/.test(part.label) &&
      Math.abs(part.frames[0].point[0] - (position - 2) * 2.15) < 0.1
    )
      shake(0.16 + "rwx".indexOf(part.label[0]) * 0.22);
    if (slug === "liens" && position === 2 && part.label === "favori")
      shake(0.78);
    if (slug === "privileges" && position === 3 && part.label === "Secrets")
      shake(0.55);
    if (slug === "mutex") {
      if (position === 2 && part.label === "Compteur") shake(0.91);
      if (position === 3 && part.label === "B") shake(0.22);
    }
  }
  if (slug === "appels-systeme" && position === 2)
    effect(
      "[data-shackle]",
      { y: -14, x: 6, rotation: -15, duration: 0.4, ease: "back.out(1.4)" },
      0.86,
    );
  if (slug === "mutex" && position === 3)
    effect(
      "[data-shackle]",
      { y: -14, x: 5, duration: 0.25, repeat: 1, repeatDelay: 0.7, yoyo: true },
      0.46,
    );
  const [x, z, , , zoom] = story.shot;
  const [cx, cy] = iso([x, z]);
  const [a, b, w, h] = bounds(story);
  const k = Math.min(0.065, Math.max(0, (zoom - 1) * 0.18));
  const [start, end] = story.focus;
  tl.to(
    svg,
    {
      attr: {
        viewBox: [
          a + k * clamp((cx - a) / w) * w,
          b + k * clamp((cy - b) / h) * h,
          w * (1 - k),
          h * (1 - k),
        ].join(" "),
      },
      duration: duration * 0.2,
      ease: "sine.inOut",
    },
    Math.max(0, start - 0.2) * duration,
  ).to(
    svg,
    {
      attr: { viewBox: bounds(story).join(" ") },
      duration: duration * 0.16,
      ease: "sine.inOut",
    },
    Math.min(0.84, end) * duration,
  );
  draw();
  return tl;
}
export function Walkthrough({
  slug,
  position,
  sequence,
  title,
}: {
  slug: string;
  position: number;
  sequence: Sequence;
  title: string;
}) {
  const story = useMemo(() => storyboard(slug, position), [slug, position]);
  const svg = useRef<SVGSVGElement>(null),
    range = useRef<HTMLInputElement>(null),
    clock = useRef<HTMLOutputElement>(null);
  const display = useRef<Display>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [paused, pause] = useState(false);
  const [speed, setSpeed] = useState(1);
  useGSAP(
    () => {
      const tl = compose(
        svg.current!,
        story,
        slug,
        position,
        range.current!,
        clock.current!,
        display.current!,
      );
      animation.current = tl;
      const media = matchMedia("(prefers-reduced-motion: reduce)");
      function sync() {
        if (media.matches) tl.pause().progress(1);
        else tl.restart();
        pause(media.matches);
      }
      sync();
      media.addEventListener("change", sync);
      return () => {
        media.removeEventListener("change", sync);
        tl.kill();
      };
    },
    { scope: svg, dependencies: [story], revertOnUpdate: true },
  );
  const ordered = story.parts
    .map((part, i) => ({ part, i }))
    .sort((a, b) => {
      const layer = (p: Part) =>
        p.payload
          ? 4
          : p.frames.length > 1
            ? 3
            : (p.frames[0].point[2] ?? 0) > 0.1
              ? 2
              : !p.label
                ? 0
                : 1;
      return (
        layer(a.part) - layer(b.part) ||
        iso(a.part.frames[0].point)[1] - iso(b.part.frames[0].point)[1]
      );
    });
  const control = "rounded-md border p-2 hover:bg-accent";
  return (
    <figure className="mt-3">
      <svg
        ref={svg}
        className="course-board block w-full h-[clamp(240px,37dvh,465px)] max-h-[76cqw]"
        role="img"
        aria-label={[
          title,
          story.caption,
          ...sequence.stations.map(([, label, message]) =>
            [label, message].filter(Boolean).join(" · "),
          ),
        ].join(". ")}
        viewBox={bounds(story).join(" ")}
      >
        <defs>
          <pattern
            id="course-grid"
            width="68"
            height="40"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M0 20L34 0 68 20 34 40Z"
              fill="none"
              stroke="#efd6c2"
              opacity=".07"
            />
          </pattern>
        </defs>
        <rect
          x="-1200"
          y="-900"
          width="2400"
          height="1800"
          fill="url(#course-grid)"
        />
        {story.tracks.map((line, i) => (
          <g
            key={i}
            fill="none"
            strokeLinejoin="round"
            opacity={
              (slug === "pagination" && position > 1 && i !== 1) ||
              (slug === "privileges" && i !== position - 1)
                ? 0.13
                : 1
            }
          >
            <polyline
              points={line.map((p) => iso(p).join(",")).join(" ")}
              stroke="#a47052"
              strokeWidth="5"
            />
            <polyline
              data-wire=""
              points={line.map((p) => iso(p).join(",")).join(" ")}
              stroke="#ffbf8e"
              strokeWidth="3"
              strokeDasharray="14 14"
            />
          </g>
        ))}
        {ordered.map(({ part, i }) => (
          <g data-part={i} key={i} transform={pose(part, 0)}>
            <g>
              {slug === "mutex" && position === 3 && part.label === "B" && (
                <g data-wait="" opacity="0" transform="translate(37 -117)">
                  <rect
                    x="-55"
                    y="-18"
                    width="110"
                    height="29"
                    rx="10"
                    fill="#594638"
                    stroke="#ffb57d"
                  />
                  <text fill="#ffcfad" fontSize="16" textAnchor="middle" y="2">
                    En attente
                  </text>
                </g>
              )}
              {part.payload ? (
                <Packet part={part} />
              ) : (
                <Illustration part={part} slug={slug} />
              )}
            </g>
            {slug === "machines-virtuelles" && part.w === 0.69 && (
              <ellipse
                data-page=""
                cy="-14"
                rx="45"
                ry="27"
                stroke="#ffe4a6"
                strokeWidth="4"
                fill="none"
                opacity="0"
              />
            )}
          </g>
        ))}
      </svg>
      <Evidence ref={display} story={story} slug={slug} position={position} />
      <figcaption className="flex flex-wrap justify-between gap-2 px-2 py-2 text-sm">
        <span>{story.caption}</span>
        <output
          aria-live="off"
          className="font-mono text-primary"
          ref={clock}
        />
      </figcaption>
      <div className="flex items-center gap-2 border-t px-2 py-3">
        <button
          className={control}
          aria-label={paused ? "Lire" : "Pause"}
          onClick={() => {
            animation.current?.paused(!paused);
            pause(!paused);
          }}
        >
          {paused ? <Play size={16} /> : <Pause size={16} />}
        </button>
        <button
          className={control}
          aria-label="Rejouer"
          onClick={() => {
            animation.current?.restart();
            pause(false);
          }}
        >
          <RotateCcw size={16} />
        </button>
        <input
          ref={range}
          type="range"
          min="0"
          max="1000"
          defaultValue={0}
          className="min-w-0 flex-1 accent-primary"
          aria-label="Position de l’animation"
          onInput={(e) => {
            animation.current?.pause().progress(+e.currentTarget.value / 1000);
            pause(true);
          }}
        />
        <select
          className={control + " bg-background text-sm"}
          aria-label="Vitesse"
          value={speed}
          onChange={(e) => {
            setSpeed(+e.target.value);
            animation.current?.timeScale(+e.target.value);
          }}
        >
          {[0.5, 1, 1.5, 2].map((n) => (
            <option key={n} value={n}>
              {String(n).replace(".", ",")}×
            </option>
          ))}
        </select>
      </div>
    </figure>
  );
}
