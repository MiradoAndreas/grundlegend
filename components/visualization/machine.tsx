"use client";
import { useId, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import type { StepPresentation } from "@/lib/db/schema";
import { Hardware, Slab } from "./hardware";
import { Experiment } from "./experiment";
import "./machine.css";

import { layoutFor, Satellites, Shelf } from "./layouts";

gsap.registerPlugin(useGSAP);

export function Machine({
  scene,
  slug,
}: {
  scene: StepPresentation;
  slug: string;
}) {
  const { nodes, focus } = scene;
  const { anchors, accessories, layered } = layoutFor(slug);
  const routes = anchors
    .slice(1)
    .map(([x, y], i) => `M${anchors[i].join(" ")}L${x} ${y}`);
  const [selected, select] = useState(focus === 3 ? 0 : focus);
  const [zoom, setZoom] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [speed, setSpeed] = useState(1);
  const root = useRef<HTMLDivElement>(null);
  const scrub = useRef<HTMLInputElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const id = useId();
  const [x, y] = anchors[selected];
  const node = nodes[selected];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        { reduce: "(prefers-reduced-motion: reduce)", all: "all" },
        (context) => {
          const reduce = context.conditions?.reduce;
          const tl = gsap.timeline({
            paused: true,
            onUpdate: () => {
              if (scrub.current)
                scrub.current.value = String(tl.progress() * 1000);
            },
            onComplete: () => {
              setPlaying(false);
              setFinished(true);
            },
          });
          timeline.current = tl;
          const q = gsap.utils.selector(root);
          tl.from(q(".station"), {
            opacity: 0,
            y: -22,
            duration: 0.6,
            stagger: 0.14,
            ease: "power2.out",
          });
          for (const i of [0, 1]) {
            const at = 0.85 + i * 1.65;
            const [a, b] = anchors[i],
              [c, d] = anchors[i + 1];
            tl.from(
              q(".wire")[i],
              { strokeDashoffset: 230, duration: 1.35, ease: "none" },
              at,
            )
              .fromTo(
                q(".packet")[i],
                { x: a, y: b, opacity: 1 },
                {
                  x: c,
                  y: d,
                  duration: 1.35,
                  ease: "none",
                  immediateRender: false,
                },
                at,
              )
              .set(q(".packet")[i], { opacity: 0 }, at + 1.35)
              .fromTo(
                q(".model")[i + 1],
                { y: 0 },
                { y: -9, yoyo: true, repeat: 1, duration: 0.27 },
                at + 1.03,
              );
          }
          if (accessories) {
            tl.from(
              q(".satellite"),
              { opacity: 0, y: -20, duration: 0.65, stagger: 0.18 },
              0.5,
            ).to(
              q(".bus"),
              { strokeDashoffset: -96, duration: 3, ease: "none" },
              0.8,
            );
          }
          // Keep the CPU bars proportional to the real bursts, including preemption.
          for (const run of q(".run")) {
            tl.from(
              run,
              {
                scaleX: 0,
                transformOrigin: "left center",
                ease: "none",
                duration: 3 * Number(run.getAttribute("data-duration")),
              },
              0.75 + 3 * Number(run.getAttribute("data-start")),
            );
          }
          const devices = q(".station");
          devices.forEach((device, i) => {
            const at = 0.55 + i * 1.45;
            const parts = gsap.utils.selector(device);
            if (parts(".queued").length)
              tl.from(
                parts(".queued"),
                { x: 22, y: 12, opacity: 0, stagger: 0.18, duration: 0.45 },
                at,
              );
            if (parts(".shackle").length)
              tl.from(
                parts(".shackle"),
                { y: -14, duration: 0.5, ease: "bounce.out" },
                at,
              );
            if (parts(".pressed-key").length)
              tl.to(
                parts(".pressed-key"),
                { y: 4, repeat: 1, yoyo: true, duration: 0.24 },
                at,
              );
            if (parts(".page-tile").length)
              tl.from(
                parts(".page-tile"),
                {
                  x: -8,
                  y: -8,
                  opacity: 0,
                  stagger: { amount: 0.65 },
                  duration: 0.4,
                },
                at,
              );
          });
          const bits = q(".station .bit");
          if (bits.length)
            tl.from(
              bits,
              { opacity: 0.22, stagger: { amount: 3.2 }, duration: 0.4 },
              0.5,
            );
          const arms = q(".arm");
          if (arms.length)
            tl.from(
              arms,
              {
                rotation: 55,
                transformOrigin: "95% 95%",
                duration: 1,
                repeat: 1,
                yoyo: true,
              },
              1,
            );
          tl.to(
            q(".active-model"),
            { y: -8, duration: 0.55, ease: "power2.out" },
            4,
          );
          if (reduce) {
            tl.progress(1);
            setPlaying(false);
            setFinished(true);
          } else {
            tl.play();
            setPlaying(true);
            setFinished(false);
          }
        },
      );
      return () => mm.revert();
    },
    { scope: root, dependencies: [selected], revertOnUpdate: true },
  );
  useGSAP(
    () => {
      timeline.current?.timeScale(speed);
    },
    { scope: root, dependencies: [speed, selected] },
  );
  useGSAP(
    () => {
      gsap.to(".camera", {
        attr: {
          viewBox: zoom ? `${x - 215} ${y - 119} 430 264` : "0 0 620 380",
        },
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 0.6,
        ease: "power2.inOut",
        overwrite: true,
      });
    },
    { scope: root, dependencies: [zoom, selected] },
  );
  function replay() {
    timeline.current?.restart();
    setFinished(false);
    setPlaying(true);
  }
  return (
    <div ref={root} className="machine">
      <div className="machine-board" data-zoom={zoom}>
        <svg
          className="camera"
          viewBox="0 0 620 380"
          role="img"
          aria-label={nodes.map((n) => n.label + " · " + n.value).join(" → ")}
          fill="#372f29"
          stroke="#493b32"
          strokeWidth="1.25"
        >
          <defs>
            <pattern
              id={id}
              patternUnits="userSpaceOnUse"
              width="56"
              height="31.36"
            >
              <path
                d="M0 0L56 31.36M0 31.36L56 0"
                fill="none"
                stroke="#ffeddc"
                opacity=".05"
              />
            </pattern>
          </defs>
          <rect
            x="-120"
            y="-100"
            width="860"
            height="600"
            fill={`url(#${id})`}
          />
          {routes.map((d, i) => (
            <g key={i} fill="none" strokeLinecap="round">
              <path d={d} strokeWidth="8" stroke="#635046" />
              <path
                className="wire"
                d={d}
                strokeWidth="4"
                stroke="#ef9969"
                strokeDasharray="230"
              />
              <g className="packet" opacity="0">
                <circle r="10" fill="#ff916a" opacity=".4" />
                <circle r="5" fill="#fff3ce" stroke="#e87842" strokeWidth="2" />
              </g>
            </g>
          ))}
          {accessories && <Satellites items={accessories} />}
          {nodes.map((n, i) => (
            <g
              key={i}
              transform={`translate(${anchors[i].join(" ")})`}
              onClick={() => {
                if (i === selected) setZoom(!zoom);
                else select(i);
              }}
              pointerEvents={zoom && i !== selected ? "none" : "auto"}
              className="cursor-pointer"
              style={{
                opacity: zoom && i !== selected ? 0 : 1,
                transition: "opacity .2s",
              }}
            >
              <g className="station">
                {layered ? (
                  <Shelf index={i} active={selected === i} />
                ) : (
                  <>
                    <path
                      d="M-99 19L0 75 99 19 0 -36Z"
                      fill="#100d0a"
                      opacity=".6"
                      stroke="none"
                    />
                    <Slab
                      r={48}
                      h={15}
                      color={i === selected ? "#f7d6b4" : "#dfcfc0"}
                    />
                    <path
                      d="M-92 0L0 51 92 0 0 -51Z"
                      fill="none"
                      stroke={i === selected ? "#df7843" : "#bda999"}
                      strokeDasharray="4 3"
                    />
                  </>
                )}
                <g className="model">
                  <g className={i === selected ? "active-model" : undefined}>
                    <Hardware node={n} />
                  </g>
                </g>
              </g>
              <g
                stroke="none"
                transform={
                  zoom
                    ? "translate(0 94)"
                    : layered
                      ? i === 0
                        ? "translate(-222 -26)"
                        : "translate(192 10)"
                      : "translate(0 88)"
                }
              >
                <rect
                  x="-94"
                  y="-15"
                  width="188"
                  height="31"
                  rx="15.5"
                  fill={i === selected ? "#f3aa7b" : "#eee2d5"}
                />
                <text textAnchor="middle" y="6" fontSize="16" fontWeight="650">
                  {n.label}
                </text>
                <text
                  textAnchor="middle"
                  y="39"
                  fontSize={n.value.length > 18 ? 14 : 16}
                  fill="#f6e7d7"
                >
                  {n.value}
                </text>
              </g>
            </g>
          ))}
        </svg>
        <button
          className="magnify"
          aria-label={zoom ? "Vue d’ensemble" : "Agrandir le composant"}
          onClick={() => setZoom(!zoom)}
        >
          {zoom ? <ZoomOut /> : <ZoomIn />}
        </button>
        <div className="machine-controls">
          <button
            aria-label={finished ? "Rejouer" : playing ? "Pause" : "Lecture"}
            onClick={() => {
              if (finished) return replay();
              timeline.current?.paused(playing);
              setPlaying(!playing);
            }}
          >
            {finished ? <RotateCcw /> : playing ? <Pause /> : <Play />}
          </button>
          <input
            type="range"
            ref={scrub}
            defaultValue="0"
            max="1000"
            aria-label="Position de l’animation"
            onChange={(e) => {
              const p = Number(e.target.value) / 1000;
              timeline.current?.pause().progress(p);
              setPlaying(false);
              setFinished(p === 1);
            }}
          />
          <button
            aria-label="Vitesse de lecture"
            onClick={() =>
              setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 0.5 : 1)
            }
          >
            {speed.toLocaleString("fr")}×
          </button>
        </div>
      </div>
      <div
        className="machine-tabs"
        role="group"
        aria-label="Examiner un composant"
      >
        {nodes.map((n, i) => (
          <button
            key={i}
            aria-pressed={selected === i}
            onClick={() => select(i)}
          >
            {n.label}
          </button>
        ))}
      </div>
      <div className="machine-caption" aria-live="polite">
        <strong>{node.goal}</strong> · {node.value}
        {selected !== focus && focus !== 3 && <p>{node.body}</p>}
      </div>
      {!scene.quiz && (
        <Experiment slug={slug} selected={selected} node={node} />
      )}
    </div>
  );
}
