"use client";
import { useContext, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Tower } from "./tower";
import { Monitor } from "./monitor";
import { BootTime, Publish } from "./guide";
import { inspect, shots, progress } from "./sequence";
import "../system/system.css";
gsap.registerPlugin(useGSAP);
export function BootScene({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null),
    camera = useRef<SVGSVGElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const id = useId();
  const publish = useContext(Publish);
  const [playing, setPlaying] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const time = useContext(BootTime);
  const shot = shots[step - 1];
  const frame = inspect(time);
  const wide = step === 1 || step === 7;
  const duration = wide ? 21 : 8;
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
      const fan = q("[data-fan]")[0],
        button = q("[data-button]")[0],
        copy = q("[data-copy]")[0];
      function draw() {
        const t = clock.t;
        const press = progress(t, 0.3, 1) - progress(t, 1, 1.4);
        button.setAttribute("transform", `translate(0 ${4 * press})`);
        fan.setAttribute("transform", `rotate(${Math.max(0, t - 1) * 137})`);
        const f = t % 1;
        copy.setAttribute(
          "transform",
          `translate(${117 + 66 * progress(f, 0, 0.5)} ${211 - (154 - 35 * (Math.floor(t) - 6)) * progress(f, 0.5, 1)})`,
        );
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
        aria-label="Le PC de Léa démarre, du bouton à son bureau Linux"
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

        <path
          d="M320 325Q377 390 457 321L529 260"
          fill="none"
          stroke="#a38b79"
          strokeWidth="6"
        />
        <g opacity={step === 5 ? 0 : step === 6 ? 0.35 : 1}>
          <Tower time={time} />
        </g>
        <Monitor time={time} />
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
