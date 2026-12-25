"use client";

import { useRef, useId, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Board, MemoryStack } from "./board";
import { cameras, caption, duration, routes, type Packet } from "./sequence";
import "../system/system.css";

gsap.registerPlugin(useGSAP);
function Message({ event, small }: { event: Packet; small: boolean }) {
  const width = event.label.length * 9 + 24;
  return (
    <g className="signal" pointerEvents="none">
      <path d={event.path} fill="none" stroke="none" />
      <g opacity="0">
        <g transform={small ? "scale(.7)" : undefined}>
          <rect
            x={-width / 2}
            y="-13"
            width={width}
            height="26"
            rx="13"
            fill={event.color}
            stroke="#f2e7d9"
          />
          <text
            textAnchor="middle"
            y="5"
            fontSize="16"
            stroke="none"
            fill="white"
            fontWeight="650"
          >
            {event.label}
          </text>
        </g>
      </g>
    </g>
  );
}

export function ComputerScene({ step }: { step: number }) {
  const root = useRef<HTMLDivElement>(null),
    camera = useRef<SVGSVGElement>(null),
    slider = useRef<HTMLInputElement>(null);
  const animation = useRef<gsap.core.Timeline | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const id = useId();
  const packets = routes[step - 1];
  useGSAP(
    () => {
      gsap.to(camera.current, {
        attr: { viewBox: cameras[step - 1] },
        duration: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 0.95,
        overwrite: true,
        ease: "power3.inOut",
      });
    },
    { scope: root, dependencies: [step] },
  );
  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const clock = { time: 0 };
      const messages = q(".signal").map((group, i) => {
        const path = group.querySelector("path") as SVGPathElement;
        return {
          badge: group.querySelector("g")!,
          path,
          length: path.getTotalLength(),
          event: packets[i],
        };
      });
      let last = -1;
      function draw() {
        const t = clock.time;
        const rate = step === 6 ? 30 : 10;
        const tick = Math.floor(t * rate);
        if (tick !== last) {
          last = tick;
          setTime(tick / rate);
        }
        if (slider.current) slider.current.value = String(t);
        for (const { badge, path, length, event } of messages) {
          const f = (t - event.start) / event.length;
          if (f <= 0 || f >= 1) {
            badge.setAttribute("opacity", "0");
            continue;
          }
          const p = path.getPointAtLength(length * f);
          badge.setAttribute("transform", `translate(${p.x} ${p.y})`);
          badge.setAttribute(
            "opacity",
            String(Math.min(1, 10 * f, 10 * (1 - f))),
          );
        }
      }
      const tl = gsap.timeline({ paused: true, repeat: -1, onUpdate: draw });
      animation.current = tl;
      tl.to(clock, { time: duration, duration, ease: "none" }, 0);
      const peripherals = q(".activity");
      const blink = (device: number, at: number) => {
        tl.fromTo(
          peripherals[device],
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.36,
            yoyo: true,
            repeat: 1,
            immediateRender: false,
          },
          at,
        );
      };
      if (step === 1) {
        blink(2, 0);
        blink(1, 3.1);
        blink(0, 4.1);
        blink(1, 7.7);
        blink(3, 10.6);
      }
      if (step === 3) {
        blink(0, 3.35);
        blink(2, 5.4);
        blink(3, 8.45);
      }
      if (step === 7) {
        blink(2, 0);
        blink(1, 5);
        blink(0, 9.55);
      }
      if (step === 4)
        tl.from(
          q(".level"),
          {
            y: "-=55",
            opacity: 0,
            duration: 0.55,
            stagger: 0.25,
            ease: "power3.out",
          },
          0.65,
        );
      if (step === 3)
        tl.from(
          q(".controller"),
          { opacity: 0, y: "-=16", duration: 0.55, stagger: 0.12 },
          0.1,
        );
      if (step === 2) tl.from(q(".traces"), { opacity: 0, duration: 0.6 }, 0);
      draw();
      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) tl.time(step === 6 ? 4 : step === 4 ? 3 : 1.25);
      else tl.play();
      setPlaying(!reduced);
    },
    { scope: root, dependencies: [step, packets], revertOnUpdate: true },
  );
  const active =
    step === 4
      ? Math.max(0, 4 - Math.floor(time / 2))
      : step === 5
        ? time < 1.6
          ? 4
          : time < 3
            ? 3
            : time < 4.8
              ? 2
              : time < 6.5
                ? 3
                : time < 8
                  ? 4
                  : 3
        : -1;
  return (
    <div className="system-scene" ref={root}>
      <svg
        className="system-view"
        viewBox={cameras[0]}
        ref={camera}
        fill="#312e29"
        stroke="#51463e"
        strokeWidth="1.1"
        strokeLinejoin="round"
        role="img"
        aria-label="Carte mère avec processeur, RAM, bus, contrôleurs et périphériques"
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
              fill="none"
              stroke="#ffeddc"
              opacity=".045"
            />
          </pattern>
        </defs>
        <rect
          x="-200"
          y="-250"
          width="1500"
          height="1050"
          fill={`url(#${id})`}
          stroke="none"
        />
        <Board step={step} time={time} />
        {step >= 4 && <MemoryStack active={active} />}
        {packets.map((event, i) => (
          <Message key={i} event={event} small={step === 5} />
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
          type="range"
          aria-label="Position dans la démonstration"
          min="0"
          max={duration}
          step=".05"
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
      <p>{caption(step, time)}</p>
    </div>
  );
}
