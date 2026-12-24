"use client";
import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
gsap.registerPlugin(useGSAP, MotionPathPlugin);

type Point = [number, number, number?];
export function project([x, y, z = 0]: Point) {
  return { x: 320 + ((x - y) * Math.sqrt(3)) / 2, y: 235 + (x + y) / 2 - z };
}
export type Entity = {
  point: Point;
  label: string;
  art: ReactNode;
  labelAbove?: boolean;
};
export type Scene<K extends string> = {
  focus: K[];
  revealPhoto?: boolean;
  route: [from: K, to: K, label: string][];
  view?: [number, number, number, number];
};
export function Stage<K extends string>({
  entities,
  links,
  scene,
  paused,
  replay,
  description,
}: {
  entities: Record<K, Entity>;
  links: [K, K, number?][];
  scene: Scene<K>;
  paused: boolean;
  replay: number;
  description: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const flow = useRef<gsap.core.Timeline | null>(null);
  const at = (k: K) => project(entities[k].point);
  function path(a: K, b: K) {
    const from = at(a),
      to = at(b);
    const bend =
      links.find(
        ([u, v]) => (u === a && v === b) || (u === b && v === a),
      )?.[2] ?? 0;
    return `M${from.x} ${from.y} Q${(from.x + to.x) / 2} ${(from.y + to.y) / 2 + bend} ${to.x} ${to.y}`;
  }
  const view = scene.view?.join(" ") ?? "0 0 640 470";
  useGSAP(
    () => {
      const motion = gsap.matchMedia();
      motion.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          normal: "(prefers-reduced-motion: no-preference)",
        },
        (ctx) => {
          const reduce = ctx.conditions?.reduce;
          const tl = gsap.timeline({
            repeat: -1,
            repeatDelay: 1.7,
            paused: true,
          });
          flow.current = tl;
          if (reduce) return;
          if (scene.revealPhoto)
            tl.set("[data-photo]", {
              scaleY: 0,
              transformOrigin: "center top",
            });
          scene.route.forEach(([from, to], i) => {
            const badge = `[data-packet="${i}"]`;
            tl.set(badge, at(from))
              .to(badge, { opacity: 1, duration: 0.18 })
              .to(badge, {
                motionPath: { path: path(from, to) },
                duration: 1.7,
                ease: "power1.inOut",
              })
              .to(`[data-station="${to}"]`, {
                y: -7,
                duration: 0.24,
                yoyo: true,
                repeat: 1,
                ease: "power1.inOut",
              })
              .to(badge, { opacity: 0, duration: 0.18 });
            const station = `[data-station="${to}"]`;
            if (scene.revealPhoto && to === "app")
              tl.to("[data-photo]", {
                scaleY: 1,
                duration: 0.66,
                ease: "steps(8)",
              });
            if (to === "cpu")
              tl.to(
                station,
                { x: 2.5, duration: 0.045, yoyo: true, repeat: 5 },
                "<",
              );
            if (to === "ram")
              tl.to(
                station + " [data-cell]",
                {
                  fill: "#ffbd73",
                  duration: 0.1,
                  repeat: 1,
                  yoyo: true,
                  stagger: 0.045,
                },
                "<",
              );
            if (to === "disk")
              tl.to(
                station + " [data-platter]",
                {
                  y: "-=7",
                  duration: 0.2,
                  repeat: 1,
                  yoyo: true,
                  stagger: 0.07,
                },
                "<",
              );
            if (to === "os")
              tl.to(
                station + " [data-kernel]",
                { y: -8, duration: 0.22, repeat: 1, yoyo: true },
                "<",
              );
          });
          tl.play();
        },
      );
      return () => motion.revert();
    },
    {
      scope: svg,
      dependencies: [scene, replay, entities, links],
      revertOnUpdate: true,
    },
  );
  useGSAP(
    () => {
      flow.current?.paused(paused);
    },
    { scope: svg, dependencies: [paused, scene, replay] },
  );
  // Keep the previous camera position when navigating during a tween.
  useGSAP(
    () => {
      const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
        ? 0
        : 0.75;
      const camera = gsap.to(svg.current, {
        attr: { viewBox: view },
        duration,
        ease: "power2.inOut",
        overwrite: true,
      });
      return () => {
        camera.kill();
      };
    },
    { scope: svg, dependencies: [view] },
  );
  return (
    <svg
      ref={svg}
      role="img"
      aria-label={[
        description,
        ...scene.route.map(
          ([from, to, label]) =>
            `${entities[from].label} vers ${entities[to].label} · ${label}`,
        ),
      ].join(". ")}
      viewBox="0 0 640 470"
      width="100%"
    >
      <defs>
        <pattern id="iso" width="48" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M0 14L24 0 48 14 24 28Z"
            stroke="#dbc4aa"
            strokeOpacity=".075"
            fill="none"
          />
        </pattern>
      </defs>
      <rect width="640" height="470" fill="url(#iso)" />
      {links.map(([a, b]) => {
        const active = scene.route.some(
          ([u, v]) => (a === u && b === v) || (b === u && a === v),
        );
        return (
          <path
            key={a + b}
            d={path(a, b)}
            fill="none"
            opacity={active || !scene.view ? 1 : 0}
            stroke={active ? "#ff995e" : "#786258"}
            strokeWidth={active ? 4 : 2}
            strokeDasharray={active ? undefined : "5 5"}
          />
        );
      })}
      {(Object.keys(entities) as K[]).map((k) => {
        const { x, y } = at(k);
        const active = scene.focus.includes(k);
        return (
          <g
            key={k}
            transform={`translate(${x} ${y})`}
            opacity={active ? 1 : scene.view ? 0 : 0.38}
            className="motion-safe:transition-opacity motion-safe:duration-500"
          >
            <g data-station={k}>{entities[k].art}</g>
            <text
              y={entities[k].labelAbove ? -81 : 73}
              textAnchor="middle"
              fontSize="18"
              fontWeight="600"
              fill={active ? "#fff0e1" : "#e2d4c8"}
              stroke="#211f1e"
              strokeWidth="5"
              paintOrder="stroke"
            >
              {entities[k].label}
            </text>
          </g>
        );
      })}
      {scene.route.map(([, , label], i) => {
        const width = 32 + label.length * 11;
        return (
          <g key={i} data-packet={i} opacity="0">
            <rect
              x={-width / 2}
              y="-18"
              width={width}
              height="36"
              rx="10"
              fill="#403631"
              stroke="#fff0dd"
              strokeWidth="2"
            />
            <text
              textAnchor="middle"
              y="7"
              fontWeight="700"
              fontSize="20"
              fill="#fff4e8"
            >
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
