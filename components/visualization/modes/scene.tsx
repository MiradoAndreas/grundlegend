"use client";
import { useContext, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Studio } from "./studio";
import { Time, Publish } from "./guide";
import { inspect, shots, events } from "./sequence";
import "../system/system.css";
gsap.registerPlugin(useGSAP);
export function ModeScene({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null),
    camera = useRef<SVGSVGElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const id = useId();
  const publish = useContext(Publish);
  const [playing, setPlaying] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const time = useContext(Time);
  const shot = shots[step - 1];
  const frame = inspect(time);
  const wide = step === 1 || step === 7;
  const duration = wide ? 18 : 8;
  useGSAP(
    () => {
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const svg = camera.current!;
      const tween = gsap.to(svg, {
        attr: { viewBox: shot.view },
        duration: reduced ? 0 : 0.85,
        ease: "power3.inOut",
        overwrite: true,
      });
      return () => {
        tween.kill();
      };
    },
    { scope: root, dependencies: [shot] },
  );
  useGSAP(
    () => {
      const clock = { t: shot.start };
      const q = gsap.utils.selector(root);
      const brush = q("[data-brush]")[0],
        lever = q("[data-switch]")[0],
        hand = q("[data-hand]")[0];
      const markers = q("[data-event]").map((node, i) => {
        const event = events[i];
        const path = root.current!.querySelector<SVGPathElement>(
          `[data-wire="${event.wire}"]`,
        )!;
        return { node, event, path, length: path.getTotalLength() };
      });
      const slide = gsap.utils.clamp(0, 1);
      function draw() {
        const t = clock.t;
        const angle = (Math.floor(t * 2) * Math.PI) / 3;
        const radius = 19 + ((t * 2) % 1) * 23;
        brush.setAttribute(
          "transform",
          `translate(${96 + radius * Math.sin(angle)} ${103 - radius * Math.cos(angle)})`,
        );
        hand.setAttribute("transform", `rotate(${t * 6})`);
        const position =
          slide((t - 5) * 4) - slide((t - 9) * 4) + slide((t - 12) * 4);
        lever.setAttribute("transform", `translate(0 ${54 * position})`);
        for (const { node, event, path, length } of markers) {
          const f = (t - event.start) / (event.end - event.start);
          const visible = f >= 0 && f < 1;
          node.setAttribute(
            "opacity",
            visible ? String(Math.min(1, f * 12, (1 - f) * 12)) : "0",
          );
          if (visible) {
            const p = path.getPointAtLength(
              length * ("reverse" in event ? 1 - f : f),
            );
            node.setAttribute("transform", `translate(${p.x} ${p.y})`);
          }
        }
        publish(Math.floor(t * 20) / 20);
        if (slider.current)
          slider.current.value = String(
            (1000 * (t - shot.start)) / (shot.end - shot.start),
          );
      }
      const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: draw });
      timeline.current = tl;
      tl.to(clock, { t: shot.end, duration, ease: "none" });
      draw();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) tl.progress(0.55);
      else tl.play();
      setPlaying(!reduced);
    },
    {
      scope: root,
      dependencies: [shot, duration, publish],
      revertOnUpdate: true,
    },
  );
  return (
    <div className="system-scene" ref={root}>
      <svg
        ref={camera}
        viewBox={shots[0].view}
        className="system-view"
        aria-label="Atelier de dessin, modes du processeur et protection du modèle"
        fill="#332a24"
        stroke="#483a31"
        strokeWidth="1.3"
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
              opacity=".065"
            />
          </pattern>
        </defs>
        <rect
          x="-200"
          y="-120"
          width="1200"
          height="800"
          fill={`url(#${id})`}
          stroke="none"
        />

        <Studio time={time} step={step} />
      </svg>
      <div className="system-controls">
        <button
          aria-label={playing ? "Pause" : "Lecture"}
          onClick={() => {
            timeline.current?.paused(playing);
            setPlaying(!playing);
          }}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <input
          type="range"
          aria-label="Position dans la démonstration"
          min="0"
          max="1000"
          ref={slider}
          defaultValue="0"
          onChange={(e) => {
            timeline.current?.pause().progress(Number(e.target.value) / 1000);
            setPlaying(false);
          }}
        />
        <button
          aria-label="Rejouer"
          onClick={() => {
            timeline.current?.restart();
            setPlaying(true);
          }}
        >
          <RotateCcw />
        </button>
      </div>
      <p>{frame.caption}</p>
    </div>
  );
}
